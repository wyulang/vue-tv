// 文件路径：android/app/src/main/java/io/github/wyulang/DeepSeekPlugin.java
package io.github.wyulang;

import android.util.Log;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.IOException;
import java.util.concurrent.TimeUnit;

import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;

@CapacitorPlugin(name = "DeepSeek")
public class DeepSeekPlugin extends Plugin {

    private static final String TAG = "DeepSeekPlugin";
    private static final String API_BASE_URL = "https://api.deepseek.com";
    // ⚠️ 生产环境请从安全存储读取，不要硬编码
    private static final String API_KEY = "sk-714fe3258a234a02a69e3b5c435397da";
    private static final MediaType JSON_MEDIA_TYPE = MediaType.parse("application/json; charset=utf-8");

    private final OkHttpClient client = new OkHttpClient.Builder()
            .connectTimeout(30, TimeUnit.SECONDS)
            .readTimeout(60, TimeUnit.SECONDS)
            .writeTimeout(60, TimeUnit.SECONDS)
            .build();

    /**
     * 简单调用：只传用户消息，内部构建 system prompt
     * 前端调用：DeepSeek.sendMessage({ message: '用户消息' })
     */
    @PluginMethod
    public void sendMessage(PluginCall call) {
        String userMessage = call.getString("message");
        Log.d(TAG, "收到消息: " + userMessage);

        if (userMessage == null || userMessage.isEmpty()) {
            call.reject("消息内容不能为空");
            return;
        }

        new Thread(() -> {
            try {
                String reply = callDeepSeekApi(userMessage);
                Log.d(TAG, "AI 回复: " + reply);

                JSObject result = new JSObject();
                result.put("success", true);
                result.put("reply", reply);
                call.resolve(result);

            } catch (IOException e) {
                Log.e(TAG, "网络请求失败", e);
                call.reject("网络请求失败: " + e.getMessage());
            } catch (Exception e) {
                Log.e(TAG, "调用 DeepSeek API 失败", e);
                call.reject("调用失败: " + e.getMessage());
            }
        }).start();
    }

    /**
     * 带对话历史的方法
     * 前端调用：DeepSeek.sendMessageWithHistory({ messages: JSON.stringify([...]) })
     */
    @PluginMethod
    public void sendMessageWithHistory(PluginCall call) {
        // ✅ 获取 JSON 字符串
        String messagesJson = call.getString("messages");
        Log.d(TAG, "收到对话历史: " + messagesJson);

        if (messagesJson == null || messagesJson.isEmpty()) {
            call.reject("消息内容不能为空");
            return;
        }

        new Thread(() -> {
            try {
                String reply = callDeepSeekApiWithHistory(messagesJson);
                Log.d(TAG, "AI 回复: " + reply);

                JSObject result = new JSObject();
                result.put("success", true);
                result.put("reply", reply);
                call.resolve(result);

            } catch (IOException e) {
                Log.e(TAG, "网络请求失败", e);
                call.reject("网络请求失败: " + e.getMessage());
            } catch (Exception e) {
                Log.e(TAG, "调用 DeepSeek API 失败", e);
                call.reject("调用失败: " + e.getMessage());
            }
        }).start();
    }

    /**
     * 实际调用 DeepSeek API（单条消息）
     */
    private String callDeepSeekApi(String userMessage) throws IOException {
        JSONObject requestJson = buildSingleMessageRequest(userMessage);
        String jsonBody = requestJson.toString();
        Log.d(TAG, "请求体: " + jsonBody);

        RequestBody body = RequestBody.create(jsonBody, JSON_MEDIA_TYPE);

        Request request = new Request.Builder()
                .url(API_BASE_URL + "/v1/chat/completions")
                .header("Authorization", "Bearer " + API_KEY)
                .header("Content-Type", "application/json")
                .post(body)
                .build();

        try (Response response = client.newCall(request).execute()) {
            String responseBody = response.body().string();
            Log.d(TAG, "响应码: " + response.code());
            Log.d(TAG, "响应体: " + responseBody);

            if (!response.isSuccessful()) {
                throw new IOException("API 请求失败: " + response.code() + " - " + responseBody);
            }

            return parseReplyFromResponse(responseBody);
        }
    }

    /**
     * 实际调用 DeepSeek API（带对话历史）
     */
    private String callDeepSeekApiWithHistory(String messagesJson) throws IOException {
        JSONObject requestJson = buildHistoryRequest(messagesJson);
        String jsonBody = requestJson.toString();
        Log.d(TAG, "请求体: " + jsonBody);

        RequestBody body = RequestBody.create(jsonBody, JSON_MEDIA_TYPE);

        Request request = new Request.Builder()
                .url(API_BASE_URL + "/v1/chat/completions")
                .header("Authorization", "Bearer " + API_KEY)
                .header("Content-Type", "application/json")
                .post(body)
                .build();

        try (Response response = client.newCall(request).execute()) {
            String responseBody = response.body().string();
            Log.d(TAG, "响应码: " + response.code());
            Log.d(TAG, "响应体: " + responseBody);

            if (!response.isSuccessful()) {
                throw new IOException("API 请求失败: " + response.code() + " - " + responseBody);
            }

            return parseReplyFromResponse(responseBody);
        }
    }

    /**
     * 构建单条消息的请求体
     */
    private JSONObject buildSingleMessageRequest(String userMessage) {
        JSONObject requestJson = new JSONObject();
        try {
            requestJson.put("model", "deepseek-chat");
            requestJson.put("stream", false);
            requestJson.put("max_tokens", 2048);
            requestJson.put("temperature", 0.7);

            JSONArray messagesArray = new JSONArray();

            // System 提示
            JSONObject systemMsg = new JSONObject();
            systemMsg.put("role", "system");
            systemMsg.put("content", "你是一名专业的小学老师，请帮我生成当前年级相应生动、能看懂的文章");
            messagesArray.put(systemMsg);

            // 用户消息
            JSONObject userMsg = new JSONObject();
            userMsg.put("role", "user");
            userMsg.put("content", userMessage);
            messagesArray.put(userMsg);

            requestJson.put("messages", messagesArray);

        } catch (Exception e) {
            Log.e(TAG, "构建请求体失败", e);
        }
        return requestJson;
    }

    /**
     * 构建带对话历史的请求体
     */
    private JSONObject buildHistoryRequest(String messagesJson) {
        JSONObject requestJson = new JSONObject();
        try {
            requestJson.put("model", "deepseek-chat");
            requestJson.put("stream", false);
            requestJson.put("max_tokens", 2048);
            requestJson.put("temperature", 0.7);

            JSONArray messagesArray = new JSONArray(messagesJson);
            requestJson.put("messages", messagesArray);

        } catch (Exception e) {
            Log.e(TAG, "构建请求体失败", e);
        }
        return requestJson;
    }

    /**
     * 从 DeepSeek API 响应中解析回复内容
     */
    private String parseReplyFromResponse(String responseBody) {
        try {
            JSONObject responseJson = new JSONObject(responseBody);

            // 检查是否有错误
            if (responseJson.has("error")) {
                JSONObject error = responseJson.getJSONObject("error");
                return "API 错误: " + error.getString("message");
            }

            // 解析路径: choices[0].message.content
            JSONArray choices = responseJson.getJSONArray("choices");
            if (choices.length() > 0) {
                JSONObject firstChoice = choices.getJSONObject(0);
                JSONObject message = firstChoice.getJSONObject("message");
                String content = message.getString("content");
                return content != null ? content : "无有效回复";
            }
            return "无有效回复";

        } catch (Exception e) {
            Log.e(TAG, "解析响应失败", e);
            return "解析回复失败: " + e.getMessage();
        }
    }
}