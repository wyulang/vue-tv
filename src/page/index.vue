<template>
  <div class="w-all flex fd-c pp10" style="height: 100vh; background: #f5f7fa;">
    <!-- 输入区域 -->
    <div class="flex ai-c">
      <input
        inputmode="search"
        v-model="query.message"
        class="ipt ipt-auto flex-1 h-46 ra-4 pl10 pr10"
        type="search"
        placeholder="输入主题，如：帮我生成一篇三年级去上学的短文"
        @keyup.enter="onOpenaiWithHistory"
        tabindex="0"
      />
      <button
        @click="onOpenaiWithHistory"
        class="btn btn-primary pl15 pr15 fs-16 flex ai-c jc-c h-46 ml15 ra-5 tv-focus"
        tabindex="0"
        :disabled="isLoading"
      >
        {{ isLoading ? '生成中...' : '生成文章' }}
      </button>

      <button
        class="btn-primary fc-fff pl10 ml10 pr10 pt4 pb4 ra-4 tv-focus"
        @click="playAudio"
        tabindex="0"
        :disabled="!info.audio"
      >
        {{ isPlaying ? '暂停' : '播放' }}
      </button>
    </div>

    <!-- 文章内容区域 -->
    <div class="pp10" style="flex: 1; overflow-y: auto;">
      <div
        v-for="(item, idx) in list"
        :key="idx"
        :class="item.select ? 'bc-f5' : ''"
        class="w-all mb10 sentence-item"
      >
        <div class="flex ai-c fs-18 en-sentence">
          <span
            v-for="(v, index) in item.words"
            :key="index"
            :class="{ 'word-highlight': v.select }"
            class="pl4 pr4 word"
          >{{ v.text }}</span>
        </div>
        <div class="fs-15 cn-sentence">{{ word[idx]?.cn }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onUnmounted } from 'vue';
import { registerPlugin } from '@capacitor/core';
import yy from '@lib/mixin';
import useStore from '../store';

const st = useStore();

// ============ 插件注册 ============
const DeepSeek = registerPlugin<{
  sendMessage(options: { message: string }): Promise<{ success: boolean; reply: string }>;
  sendMessageWithHistory(options: { messages: string }): Promise<{ success: boolean; reply: string }>;
}>('DeepSeek');

const EdgeTTS = registerPlugin<{
  toSpeek(options: {
    message: string;
    lang?: string;
    name?: string;
    rate?: number;
    pitch?: number;
    volume?: number;
    sentence?: boolean;
    word?: boolean;
  }): Promise<{ audioBase64: string; format: string; metadata?: string }>;
}>('EdgeTTS');

// ============ 响应式数据 ============
const query = reactive({
  message: '帮我生成一篇三年级去上学的短文',
});

const isLoading = ref(false);
const isPlaying = ref(false);
const list = ref<any[]>([]);
const word = ref<any[]>([]);

const info = ref<{
  url: string;
  audio: HTMLAudioElement | null;
}>({
  url: '',
  audio: null,
});

let rafId: number | null = null;
let isHighlighting = false;

// ============ ✅ 清理音频资源（统一方法） ============
function clearAudio() {
  // 停止高亮循环
  stopHighlightLoop();

  // 暂停并清理音频
  if (info.value.audio) {
    info.value.audio.pause();
    info.value.audio.src = '';
    info.value.audio.load();
    info.value.audio = null;
  }

  // 释放 URL
  if (info.value.url) {
    URL.revokeObjectURL(info.value.url);
    info.value.url = '';
  }

  isPlaying.value = false;
}

// ============ 安全解析 DeepSeek 返回的 JSON ============
function safeParseReply(reply: string): any[] {
  try {
    return JSON.parse(reply);
  } catch {
    const cleaned = reply
      .replace(/\\r\\n|\\r|\\n/g, ' ')
      .replace(/\r\n|\r|\n/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const codeMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (codeMatch) {
      try { return JSON.parse(codeMatch[1].trim()); } catch {}
    }

    const arrayMatch = cleaned.match(/\[[\s\S]*\]/);
    if (arrayMatch) {
      try { return JSON.parse(arrayMatch[0]); } catch {}
    }

    const fixed = cleaned.replace(/,\s*}/g, '}').replace(/,\s*\]/g, ']');
    return JSON.parse(fixed);
  }
}

// ============ 生成文章 ============
function onOpenaiWithHistory() {
  if (isLoading.value) return;

  // ✅ 清理旧音频和状态
  clearAudio();
  list.value = [];
  word.value = [];

  const historyMessages = [
    { role: 'system', content: '你是一名专业的小学老师，请帮我生成当前年级相应生动、能看懂的英语小文章' },
    {
      role: 'system',
      content: `文章为10句话，要求JSON格式输出，格式为:[{en:'....',cn:'....'},...]`
    },
    { role: 'user', content: query.message }
  ];

  isLoading.value = true;
  yy.spinner.show({ type: 4, message: '生成中...' });

  DeepSeek.sendMessageWithHistory({
    messages: JSON.stringify(historyMessages)
  })
    .then(res => {
      if (res.success && res.reply) {
        const parsed = safeParseReply(res.reply);
        word.value = parsed;
        generateTTS(parsed);
      } else {
        yy.spinner.close();
        isLoading.value = false;
      }
    })
    .catch(() => {
      yy.spinner.close();
      isLoading.value = false;
    });
}

// ============ TTS 语音合成 ============
function generateTTS(speakData: any[]) {
  const speakText = speakData.map(s => s.en).join('. ');

  EdgeTTS.toSpeek({
    message: speakText,
    ...st.ttsConfig,
    sentence: true,
    word: true
  })
    .then(res => {
      yy.spinner.close();
      isLoading.value = false;
      console.log('TTS 返回:', res);

      if (res.audioBase64 && res.audioBase64.length > 0) {
        createAudio(res.audioBase64);
      }

      if (res.metadata) {
        list.value = parseTtsMetadata(res.metadata);
        console.log('解析后的句子:', list.value);
      }
    })
    .catch(() => {
      yy.spinner.close();
      isLoading.value = false;
    });
}

// ============ 创建音频 ============
function createAudio(base64: string) {
  // ✅ 确保旧资源已清理
  clearAudio();

  // 解码 Base64
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: 'audio/webm' });
  const url = URL.createObjectURL(blob);

  info.value.url = url;
  const audio = new Audio(url);
  info.value.audio = audio;

  // ✅ 监听播放事件
  audio.addEventListener('play', () => {
    isPlaying.value = true;
    startHighlightLoop();
  });
  audio.addEventListener('pause', () => {
    isPlaying.value = false;
    stopHighlightLoop();
  });
  audio.addEventListener('ended', () => {
    isPlaying.value = false;
    clearHighlights();
    stopHighlightLoop();
    // ✅ 播放结束后重置音频到起点，方便再次播放
    audio.currentTime = 0;
  });
  audio.addEventListener('seeking', () => {
    setWordHighlight();
  });
  audio.addEventListener('error', (e) => {
    console.error('音频错误:', e);
  });
}

// ============ 高亮循环 ============
function startHighlightLoop() {
  stopHighlightLoop();
  isHighlighting = true;

  function loop() {
    if (!isHighlighting || !info.value.audio || info.value.audio.paused) {
      isHighlighting = false;
      rafId = null;
      return;
    }
    setWordHighlight();
    rafId = requestAnimationFrame(loop);
  }

  rafId = requestAnimationFrame(loop);
}

function stopHighlightLoop() {
  isHighlighting = false;
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

// ============ 播放控制 ============
function playAudio() {
  if (!info.value.audio) return;

  if (isPlaying.value) {
    info.value.audio.pause();
  } else {
    // ✅ 如果音频已结束，重置到起点
    if (info.value.audio.ended) {
      info.value.audio.currentTime = 0;
    }
    info.value.audio.play().catch((err) => {
      console.error('播放失败:', err);
    });
  }
}

// ============ 高亮更新 ============
function setWordHighlight() {
  if (!info.value.audio) return;
  const currentTime = info.value.audio.currentTime;

  // 重置所有高亮
  for (const item of list.value) {
    item.select = false;
    if (item.words) {
      for (const v of item.words) {
        v.select = false;
      }
    }
  }

  // 查找当前句子
  let foundSentence = null;
  for (const item of list.value) {
    if (currentTime >= item.start && currentTime <= item.end) {
      foundSentence = item;
      break;
    }
  }

  if (!foundSentence) return;
  foundSentence.select = true;

  // 高亮当前单词
  if (foundSentence.words) {
    for (const v of foundSentence.words) {
      v.select = (currentTime >= v.start && currentTime <= v.end);
    }
  }
}

function clearHighlights() {
  for (const item of list.value) {
    item.select = false;
    if (item.words) {
      for (const v of item.words) {
        v.select = false;
      }
    }
  }
}

// ============ 解析 TTS Metadata ============
function parseTtsMetadata(rawMetadata: string) {
  const jsonBlocks: string[] = [];
  let depth = 0;
  let start = -1;

  for (let i = 0; i < rawMetadata.length; i++) {
    if (rawMetadata[i] === '{') {
      if (depth === 0) start = i;
      depth++;
    } else if (rawMetadata[i] === '}') {
      depth--;
      if (depth === 0 && start !== -1) {
        jsonBlocks.push(rawMetadata.substring(start, i + 1));
        start = -1;
      }
    }
  }

  const entries = jsonBlocks
    .map(block => {
      try { return JSON.parse(block); } catch { return null; }
    })
    .filter(Boolean);

  const words: any[] = [];
  const sentences: any[] = [];

  for (const entry of entries) {
    const meta = entry.Metadata?.[0];
    if (!meta) continue;
    const { Type, Data } = meta;
    if (Type === 'WordBoundary') {
      words.push({
        text: Data.text.Text,
        offsetMs: Data.Offset / 10000,
        durationMs: Data.Duration / 10000,
        start: Data.Offset / 10000000,
        end: (Data.Offset + Data.Duration) / 10000000,
      });
    } else if (Type === 'SentenceBoundary') {
      sentences.push({
        text: Data.text.Text,
        offsetMs: Data.Offset / 10000,
        durationMs: Data.Duration / 10000,
        start: Data.Offset / 10000000,
        end: (Data.Offset + Data.Duration) / 10000000,
        words: [],
      });
    }
  }

  return sentences.map(sentence => ({
    ...sentence,
    words: words.filter(w =>
      w.offsetMs >= sentence.offsetMs &&
      w.offsetMs < sentence.offsetMs + sentence.durationMs
    ),
  }));
}

// ============ 生命周期 ============
onUnmounted(() => {
  clearAudio();
});
</script>

<style lang="less" scoped>
// ============ TV 焦点样式 ============
.tv-focus {
  transition: transform 0.2s, box-shadow 0.2s, outline 0.2s;
  outline: 2px solid transparent;
  outline-offset: 2px;
}

.tv-focus:focus {
  transform: scale(1.05);
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
  outline: 2px solid #ffd700;
  outline-offset: 2px;
  z-index: 10;
}

// ============ 文章样式 ============
.sentence-item {
  transition: background-color 0.2s;
  padding: 8px 12px;
  border-radius: 8px;
  margin-bottom: 10px;
}

.bc-f5 {
  background-color: #f5f5f5;
}

.en-sentence {
  flex-wrap: wrap;
  gap: 2px;
}

.word {
  transition: background-color 0.15s ease, color 0.15s ease, transform 0.15s ease;
  padding: 2px 4px;
  border-radius: 3px;
  display: inline-block;
}

.word-highlight {
  background-color: #ffd700;
  color: #1a1a1a;
  font-weight: 700;
  box-shadow: 0 0 12px rgba(255, 215, 0, 0.5);
  transform: scale(1.05);
}

.cn-sentence {
  color: #666;
  margin-top: 4px;
  padding-left: 4px;
  border-left: 3px solid #4a90d9;
  padding-left: 8px;
}

// ============ 基础样式 ============
.ipt {
  border: 1px solid #ddd;
  outline: none;
  background: #fff;
  height: 46px;
  border-radius: 4px;
  padding: 0 10px;
  &:focus {
    border-color: #4a90d9;
  }
}

.btn {
  background: #4a90d9;
  color: #fff;
  border: none;
  cursor: pointer;
  user-select: none;
  border-radius: 5px;
  &:active {
    opacity: 0.7;
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}
</style>