<template>
  <section class="w-all hv-all eye-bg flex fd-c">
    <div class="h-50 w-all flex pl10 pr10 ra-5 sha-card ai-c">
      <span class="ft-filte fc-aa fs-16 pp8">每日一读</span>
      <span class="ft-filte fc-aa fs-16 pp8">听力练习</span>
      <span class="flex-1"></span>
      <svg @click="playConfig" @keydown="playConfig" tabindex="0" class="w-20 h-20" viewBox="0 0 1024 1024" version="1.1"
        xmlns="http://www.w3.org/2000/svg">
        <path
          d="M617.28 162.56v635.221333c0 33.28-26.624 60.16-59.392 60.16a58.88 58.88 0 0 1-31.573333-9.173333l-128.810667-81.450667c7.936-3.413333 16.512-5.205333 25.173333-5.205333h2.218667c10.538667 0.170667 19.157333-9.386667 21.845333-24.32 0.256-1.194667 0.256-101.333333 0-102.485333-2.688-14.933333-11.306667-24.576-21.845333-24.32h-2.176c-36.138667 0-65.536-30.506667-65.536-68.010667 0-12.330667 5.632-25.856 5.717333-25.984a31.658667 31.658667 0 0 0-10.581333-37.632l-63.744-36.650667a29.44 29.44 0 0 0-12.245333-2.56 32.554667 32.554667 0 0 0-23.509334 9.941334c-7.68 8.234667-32 29.653333-51.498666 29.653333-19.797333 0-44.202667-21.802667-51.925334-30.208a32.512 32.512 0 0 0-23.68-10.112 30.165333 30.165333 0 0 0-12.629333 2.730667l-18.901333 10.752V347.818667c0-46.549333 37.248-84.266667 83.242666-84.266667h108.629334l240.256-152.021333a59.050667 59.050667 0 0 1 81.92 19.114666c5.930667 9.6 9.045333 20.650667 9.045333 31.914667z m260.906667-49.92c194.602667 202.837333 194.602667 532.224 0 735.061333a32.256 32.256 0 0 1-47.957334-0.896 38.101333 38.101333 0 0 1-9.514666-26.026666 37.973333 37.973333 0 0 1 10.368-25.685334c167.04-174.08 167.04-455.765333 0-629.888a37.845333 37.845333 0 0 1-10.325334-25.6 38.186667 38.186667 0 0 1 9.472-26.026666 32.256 32.256 0 0 1 47.957334-0.896z m-117.12 145.066667c118.272 122.666667 118.272 322.304 0 444.885333a31.573333 31.573333 0 0 1-47.445334-1.408 38.656 38.656 0 0 1-9.130666-26.24 38.186667 38.186667 0 0 1 10.453333-25.642667c90.368-93.653333 90.368-244.608 0-338.261333a38.229333 38.229333 0 0 1-10.453333-25.6 38.656 38.656 0 0 1 9.173333-26.282667 31.573333 31.573333 0 0 1 47.402667-1.408zM135.104 501.589333c7.082667 0 13.994667 2.986667 18.56 7.936 6.058667 6.570667 25.130667 23.637333 40.533333 23.637334 15.36 0 34.304-16.768 40.32-23.210667a25.429333 25.429333 0 0 1 27.946667-5.76l49.792 28.629333a24.789333 24.789333 0 0 1 8.277333 29.44c0 0.042667-4.437333 10.666667-4.437333 20.309334 0 29.354667 22.997333 53.162667 51.2 53.162666h1.706667c8.234667-0.213333 15.018667 7.338667 17.109333 18.986667 0.213333 0.938667 0.213333 79.274667 0 80.213333-2.090667 11.648-8.874667 19.157333-17.066667 18.986667h-1.706666c-28.245333 0-51.242667 23.808-51.242667 53.162667 0 9.642667 4.394667 20.224 4.48 20.309333a24.576 24.576 0 0 1-7.893333 29.056l-50.56 29.098667a23.338667 23.338667 0 0 1-9.813334 2.176 24.96 24.96 0 0 1-18.688-8.234667c-6.101333-6.954667-25.514667-25.173333-41.429333-25.173333-15.786667 0-35.541333 18.346667-41.216 24.704a24.96 24.96 0 0 1-27.989333 6.058666l-48.853334-28.245333a24.746667 24.746667 0 0 1-8.234666-29.44c0-0.085333 4.437333-10.666667 4.437333-20.309333 0-29.354667-22.997333-53.162667-51.242667-53.162667h-1.706666c-8.448 0-15.018667-7.466667-17.109334-19.029333-0.170667-0.896-0.170667-79.232 0-80.170667 2.133333-11.648 8.874667-19.2 17.109334-18.986667h1.706666c28.245333 0 51.242667-23.808 51.242667-53.162666 0-8.448-3.413333-17.621333-4.266667-19.84l-0.170666-0.512a24.533333 24.533333 0 0 1 7.808-29.013334l51.498666-29.44a23.765333 23.765333 0 0 1 9.898667-2.133333v-0.042667z m58.154667 115.541334l-5.333334 0.213333c-38.869333 2.816-69.546667 36.352-69.546666 77.226667 0 42.752 33.493333 77.44 74.88 77.44l5.376-0.213334c38.869333-2.816 69.546667-36.352 69.546666-77.226666 0-42.752-33.493333-77.44-74.922666-77.44z"
          fill="#707070" p-id="30994"></path>
      </svg>
    </div>
    <div class="w-all">
      <router-view></router-view>
    </div>
  </section>

  <dig :isHeader="false" v-model="isPlay">
    <div class="pp30 sha-card">
      <div class="flex ai-c">
        <span class="wi-110 fs-16">语言类型</span>
        <Select v-model="st.ttsConfig.lang" class="w-250 h-40"
          @change="v => { st.nameList = v.item.list; st.ttsConfig.name = '' }" :data="st.voiceList"></Select>
      </div>
      <div class="flex mt15 ai-c">
        <span class="wi-110 fs-16">语音</span>
        <Select v-model="st.ttsConfig.name" class="w-250 h-40" props="name,value" :data="st.nameList"></Select>
      </div>
      <div class="flex mt15 ai-c">
        <span class="wi-110 fs-16">音量</span>
        <input v-model="st.ttsConfig.volume" class="w-all" step="0.01" max="2" min="0.01" type="range">
        <span>{{ st.ttsConfig.volume }}</span>
      </div>
      <div class="flex mt15 ai-c">
        <span class="wi-110 fs-16">说话速率</span>
        <input v-model="st.ttsConfig.rate" class="w-all" step="0.01" max="2" min="0.01" type="range">
        <span>{{ st.ttsConfig.rate }}</span>
      </div>
      <div class="flex mt15 ai-c">
        <span class="wi-110 fs-16">音频(赫兹)</span>
        <input v-model="st.ttsConfig.pitch" class="w-all" step="0.01" max="2" min="0.01" type="range">
        <span>{{ st.ttsConfig.pitch }}</span>
      </div>

      <div class="flex mt15 jc-e ai-c">
        <div @click="isPlay = false" class="btn hand btn-small btn-default ra-3">取消</div>
        <div @click="btnSave()" class="btn hand btn-small btn-primary ml10 ra-3">保存</div>
      </div>
    </div>
  </dig>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import yy from '@lib/mixin.ts';

import useStore from './store';
const st = useStore();
import config from './store/tts.conf';

import { useRoute, useRouter } from "vue-router";
const re = useRoute();
const rt = useRouter();

const isPlay = ref(false)

function formatTip(e) {
  return e
}

function playConfig() {
  isPlay.value = true;
}

function btnSave() {
  isPlay.value = false;
  yy.storage('ttsConfig', st.ttsConfig);
  yy.storage('nameList', st.nameList);
}

if (!yy.storage('voiceList')) {
  config.voices().then(list => {
    yy.storage('voiceList', list);
    yy.storage('nameList', list[0].list);
    st.nameList = list[0].list;
    st.voiceList = list;
    yy.storage('ttsConfig', {
      name: st.nameList[0].value,
      lang: "en-GB",
      pitch: 1,
      rate: 1,
      volume: 1,
    })
    st.ttsConfig = {
      name: st.nameList[0].value,
      lang: "en-GB",
      pitch: 1,
      rate: 1,
      volume: 1,
    }
  })
}
</script>

<style lang="less">
.text-input {
  background: rgba(255, 255, 255, 0.4);
  backdrop-filter: blur(10px);
  // border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 0px 1px rgba(0, 0, 0, 0.1);
}

.white-text {
  text-shadow: 1px 1px 2px rgba(75, 75, 75, 0.3);
  /* 增加阴影提升辨识度 */
}

.ft-filte {
  text-shadow: 0 1px 3px #5886d366;
}

.eye-bg {
  background: radial-gradient(circle at 20% 30%,
      rgba(179, 224, 255, 0.8),
      transparent 40%),
    radial-gradient(circle at 80% 70%,
      rgba(102, 194, 255, 0.6),
      transparent 40%),
    linear-gradient(to bottom, #f0f9ff, #d4eeff);

  .glass-card {
    background: rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.3);
    box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
  }
}
</style>