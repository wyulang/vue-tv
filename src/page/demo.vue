<template>
  <div class="tts-demo-container">
    <h2>🎙️ 多语言 TTS 朗读演示</h2>

    <div class="form-group">
      <label>选择声音 (Voice):</label>
      <select v-model="selectedVoice">
        <option v-for="voice in voiceList" :key="voice.value" :value="voice.value">
          {{ voice.lable || voice.name }} ({{ voice.lang || '通用' }})
        </option>
      </select>
    </div>

    <div class="form-group">
      <label>语速 (Rate):</label>
      <input type="range" min="0.5" max="2.0" step="0.1" v-model.number="rate" />
      <span class="range-val">{{ rate }}x</span>
    </div>

    <div class="form-group">
      <label>音调 (Pitch):</label>
      <input type="range" min="0.5" max="2.0" step="0.1" v-model.number="pitch" />
      <span class="range-val">{{ pitch }}x</span>
    </div>

    <div class="form-group">
      <label>音量 (Volume):</label>
      <input type="range" min="0.5" max="2.0" step="0.1" v-model.number="volume" />
      <span class="range-val">{{ volume }}x</span>
    </div>

    <div class="form-group">
      <label>朗读文本:</label>
      <textarea v-model="text" rows="4" placeholder="请输入要朗读的英文或中文文本..."></textarea>
    </div>

    <!-- 开启边界数据的开关 -->
    <div class="form-group checkbox-group">
      <label>
        <input type="checkbox" v-model="enableBoundary" />
        开启单词/句子边界数据 (用于实现高亮效果)
      </label>
    </div>

    <div class="actions">
      <button @click="playTTS" :disabled="isLoading">
        {{ isLoading ? '⏳ 合成中...' : '▶️ 播放语音' }}
      </button>
    </div>

    <!-- 用于展示返回的边界数据 -->
    <div v-if="metadataList.length > 0" class="metadata-box">
      <h4>📝 边界数据 (Metadata) 预览:</h4>
      <pre>{{ JSON.stringify(metadataList, null, 2) }}</pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { registerPlugin } from '@capacitor/core';

// 注册 Capacitor 插件
const EdgeTTS = registerPlugin('EdgeTTS');

// --- 响应式数据 ---
const isLoading = ref(false);
const text = ref("My Bicycle. I have a bicycle. It is red and has two wheels.");
const selectedVoice = ref("zh-CN-XiaoxiaoNeural");
const rate = ref(1.0);
const pitch = ref(1.0);
const volume = ref(1.0);
const enableBoundary = ref(false);
const metadataList = ref<any[]>([]);

// 语音列表（这里你可以直接写死，也可以通过调用原生 `getVoice` 方法动态获取）
// 为了演示方便，这里写死几个常用的示例
const voiceList = ref([
  { lable: "晓晓 (中文)", value: "zh-CN-XiaoxiaoNeural", lang: "zh-CN" },
  { lable: "云溪 (中文)", value: "zh-CN-YunxiNeural", lang: "zh-CN" },
  { lable: "Aria (美式)", value: "en-US-AriaNeural", lang: "en-US" },
  { lable: "Jenny (美式)", value: "en-US-JennyNeural", lang: "en-US" },
  { lable: "Libby (英式)", value: "en-GB-LibbyNeural", lang: "en-GB" },
  { lable: "Ryan (英式)", value: "en-GB-RyanNeural", lang: "en-GB" },
]);

// --- 核心方法：调用原生语音合成并播放 ---
const playTTS = async () => {
  if (!text.value.trim()) {
    alert("请输入需要朗读的文本！");
    return;
  }

  isLoading.value = true;
  metadataList.value = []; // 清空上次的边界数据

  try {
    // 1. 调用原生 Java 插件
    const result = await EdgeTTS.toSpeek({
      message: text.value,
      // 动态匹配选中的语音对应的语言
      lang: voiceList.value.find(v => v.value === selectedVoice.value)?.lang || 'en-US',
      name: selectedVoice.value,
      rate: rate.value,
      pitch: pitch.value,
      volume: volume.value,
      sentence: enableBoundary.value,
      word: enableBoundary.value
    });

    // 2. 处理返回的边界数据 (Metadata)
    if (result.metadata && enableBoundary.value) {
      let metaStr = result.metadata;
      // 匹配大括号包裹的 JSON 对象，处理边缘情况
      let jsonObjects = metaStr.match(/\{[^{}]*\}/g);
      if (jsonObjects) {
        metadataList.value = jsonObjects.map(str => JSON.parse(str));
        console.log("✅ 获取到的单词/句子边界数据：", metadataList.value);
      }
    }

    // 3. 处理音频数据 (Base64 -> Blob -> Audio)
    if (result.audioBase64) {
      const binaryString = atob(result.audioBase64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      // Edge 返回的是 webm 格式
      const blob = new Blob([bytes.buffer], { type: 'audio/webm' });
      const audioUrl = URL.createObjectURL(blob);
      
      // 创建 Audio 实例播放
      const audio = new Audio(audioUrl);
      await audio.play();
      console.log("✅ 播放完成！");
    }

  } catch (error) {
    console.error("❌ TTS 合成或播放失败:", error);
    alert("播放失败，请查看控制台错误信息。");
  } finally {
    isLoading.value = false;
  }
};

// 页面加载时的可选操作
onMounted(() => {
  console.log("EdgeTTS 插件已准备就绪");
});
</script>

<style lang="less" scoped>
.tts-demo-container {
  max-width: 600px;
  background: #f9f9f9;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  font-family: Arial, sans-serif;

  h2 {
    text-align: center;
    color: #333;
  }

  .form-group {
    margin-bottom: 16px;

    label {
      display: block;
      font-weight: bold;
      margin-bottom: 6px;
      color: #555;
    }

    select, textarea {
      width: 100%;
      padding: 10px;
      border: 1px solid #ccc;
      border-radius: 6px;
      box-sizing: border-box;
    }

    input[type="range"] {
      width: calc(100% - 60px);
      vertical-align: middle;
    }

    .range-val {
      display: inline-block;
      width: 40px;
      text-align: right;
      font-weight: bold;
      color: #007aff;
    }
  }

  .checkbox-group {
    display: flex;
    align-items: center;
    input {
      margin-right: 8px;
    }
    label {
      margin-bottom: 0;
      cursor: pointer;
    }
  }

  .actions {
    text-align: center;
    margin-top: 20px;

    button {
      background: #007aff;
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      font-size: 16px;
      cursor: pointer;
      transition: background 0.2s;

      &:hover:not(:disabled) {
        background: #005bb5;
      }
      &:disabled {
        background: #a0c4ff;
        cursor: not-allowed;
      }
    }
  }

  .metadata-box {
    margin-top: 20px;
    border-top: 1px solid #e0e0e0;
    padding-top: 16px;

    pre {
      background: #2d2d2d;
      color: #f8f8f2;
      padding: 12px;
      border-radius: 6px;
      overflow-x: auto;
      font-size: 13px;
      max-height: 300px;
      overflow-y: auto;
    }
  }
}
</style>