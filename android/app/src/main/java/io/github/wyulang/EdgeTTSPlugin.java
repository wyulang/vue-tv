package io.github.wyulang;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.TimeUnit;

import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import okhttp3.WebSocket;
import okhttp3.WebSocketListener;
import okio.ByteString;

@CapacitorPlugin(name = "EdgeTTS")
public class EdgeTTSPlugin extends Plugin {

    private static final String TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
    private static final String CHROMIUM_FULL_VERSION = "143.0.3650.75";

    /**
     * 对外暴露的 TTS 合成方法
     */
    @PluginMethod
    public void toSpeek(PluginCall call) {
        // 1. 解析前端传入的参数
        String message = call.getString("message");
        String lang = call.getString("lang", "en-US");
        String name = call.getString("name", "en-US-AriaNeural");
        Float rate = call.getFloat("rate", 1.0f);
        Float pitch = call.getFloat("pitch", 1.0f);
        Float volume = call.getFloat("volume", 1.0f);
        
        // 边界控制开关（默认关闭）
        boolean sentence = call.getBoolean("sentence", false);
        boolean word = call.getBoolean("word", false);

        if (message == null || message.isEmpty()) {
            call.reject("Message cannot be empty");
            return;
        }

        // 2. 开启子线程进行 WebSocket 网络请求（防止阻塞 UI）
        new Thread(() -> {
            try {
                TTSResult result = startTTSConnection(
                        message, lang, name, rate, pitch, volume, sentence, word
                );

                JSObject ret = new JSObject();
                // 将二进制音频数据转为 Base64 字符串，方便前端播放
                ret.put("audioBase64", android.util.Base64.encodeToString(result.audioData, android.util.Base64.NO_WRAP));
                ret.put("format", "webm");
                
                // 如果有边界数据，一并返回给前端
                if (result.metadata != null && !result.metadata.isEmpty()) {
                    ret.put("metadata", result.metadata);
                }

                call.resolve(ret);
            } catch (Exception e) {
                e.printStackTrace();
                call.reject("TTS Error: " + e.getMessage());
            }
        }).start();
    }

    // --- 数据容器类 ---
    private static class TTSResult {
        byte[] audioData;
        String metadata;
        public TTSResult(byte[] audioData, String metadata) {
            this.audioData = audioData;
            this.metadata = metadata;
        }
    }

    // --- 核心 WebSocket 通信与边界处理逻辑 ---
    private TTSResult startTTSConnection(String text, String lang, String voiceName, float rate, float pitch, float volume, boolean sentence, boolean word) throws Exception {
        OkHttpClient client = new OkHttpClient.Builder()
                .connectTimeout(10, TimeUnit.SECONDS)
                .writeTimeout(10, TimeUnit.SECONDS)
                .readTimeout(30, TimeUnit.SECONDS)
                .build();

        String secMsGecToken = generateSecMsGecToken();
        String url = "wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=" 
                + TRUSTED_CLIENT_TOKEN + "&Sec-MS-GEC=" + secMsGecToken + "&Sec-MS-GEC-Version=1-" + CHROMIUM_FULL_VERSION;

        Request request = new Request.Builder()
                .url(url)
                .addHeader("Origin", "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold")
                .addHeader("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/" + CHROMIUM_FULL_VERSION.split("\\.")[0] + ".0.0.0 Safari/537.36 Edg/" + CHROMIUM_FULL_VERSION.split("\\.")[0] + ".0.0.0")
                .build();

        final byte[][] audioChunks = {null};
        final StringBuilder metadataBuilder = new StringBuilder();
        final Object lock = new Object();

        WebSocketListener listener = new WebSocketListener() {
            @Override
            public void onOpen(WebSocket webSocket, Response response) {
                // 1. 发送配置请求，开启单词和句子边界
                String configJson = "Content-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n" +
                        "{\"context\":{\"synthesis\":{\"audio\":{\"metadataoptions\":{\"sentenceBoundaryEnabled\":" + sentence + ",\"wordBoundaryEnabled\":" + word + "},\"outputFormat\":\"webm-24khz-16bit-mono-opus\"}}}}";
                webSocket.send(configJson);

                // 2. 发送 SSML 语音合成数据
                String ssml = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xmlns:mstts='https://www.w3.org/2001/mstts' xml:lang='" + lang + "'>" +
                        "<voice name='" + voiceName + "'>" +
                        "<prosody pitch='" + getSsmlValue(pitch) + "' rate='" + getSsmlValue(rate) + "' volume='" + getSsmlValue(volume) + "'>" +
                        escapeXml(text) +
                        "</prosody></voice></speak>";

                String ssmlPayload = "X-RequestId:" + java.util.UUID.randomUUID().toString().replace("-", "") + 
                        "\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:" + new java.util.Date() + "\r\nPath:ssml\r\n\r\n" + ssml;
                webSocket.send(ssmlPayload);
            }

            @Override
            public void onMessage(WebSocket webSocket, String text) {
                // 3. 捕获并拼接 metadata (包含单词边界信息)
                if (text.contains("Path:audio.metadata")) {
                    String separator = "Path:audio.metadata\r\n";
                    int contentIndex = text.indexOf(separator) + separator.length();
                    if (contentIndex < text.length()) {
                        metadataBuilder.append(text.substring(contentIndex));
                    }
                }
                // 4. 结束信号
                if (text.contains("Path:turn.end")) {
                    webSocket.close(1000, "Complete");
                }
            }

            @Override
            public void onMessage(WebSocket webSocket, ByteString bytes) {
                // 5. 处理并拼接音频二进制块
                String separator = "Path:audio\r\n";
                String msg = bytes.utf8();
                int contentIndex = msg.indexOf(separator);
                if (contentIndex != -1) {
                    byte[] currentChunk = bytes.toByteArray();
                    byte[] extracted = new byte[currentChunk.length - (contentIndex + separator.length())];
                    System.arraycopy(currentChunk, contentIndex + separator.length(), extracted, 0, extracted.length);
                    
                    if (audioChunks[0] == null) {
                        audioChunks[0] = extracted;
                    } else {
                        byte[] combined = new byte[audioChunks[0].length + extracted.length];
                        System.arraycopy(audioChunks[0], 0, combined, 0, audioChunks[0].length);
                        System.arraycopy(extracted, 0, combined, audioChunks[0].length, extracted.length);
                        audioChunks[0] = combined;
                    }
                }
            }

            @Override
            public void onClosing(WebSocket webSocket, int code, String reason) {
                synchronized (lock) { lock.notify(); }
            }

            @Override
            public void onFailure(WebSocket webSocket, Throwable t, Response response) {
                t.printStackTrace();
                synchronized (lock) { lock.notify(); }
            }
        };

        WebSocket ws = client.newWebSocket(request, listener);
        client.dispatcher().executorService().shutdown();
        
        // 阻塞直到语音合成结束
        synchronized (lock) { lock.wait(); }

        if (audioChunks[0] == null) {
            throw new Exception("No audio data received");
        }
        return new TTSResult(audioChunks[0], metadataBuilder.toString());
    }

    // --- 辅助工具方法 ---

    private String generateSecMsGecToken() {
        long windowsTicks = (System.currentTimeMillis() / 1000) + 11644473600L;
        long roundedTicks = windowsTicks * 10000000L;
        roundedTicks = roundedTicks - (roundedTicks % 3000000000L);

        String strToHash = roundedTicks + TRUSTED_CLIENT_TOKEN;
        try {
            java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(strToHash.getBytes(StandardCharsets.US_ASCII));
            return bytesToHex(digest).toUpperCase();
        } catch (Exception e) {
            return "";
        }
    }

    private String bytesToHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder();
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }

    private String getSsmlValue(float value) {
        if (value == 1.0f) return "medium";
        if (value > 1.0f) {
            return "+" + ((int)((value - 1.0f) * 100)) + "%";
        }
        return "-" + ((int)((1.0f - value) * 100)) + "%";
    }

    private String escapeXml(String unsafe) {
        return unsafe.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;").replace("'", "&apos;");
    }
}