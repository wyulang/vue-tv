import { defineStore } from 'pinia'
function storage(key: any, value: any = "", type: any = "") {
  if (type) {
    localStorage.removeItem(key);
    return;
  } else {
    if (!!value) {
      return localStorage.setItem(key, JSON.stringify(value));
    } else {
      let val = localStorage.getItem(key) || "";
      return (val && JSON.parse(val)) || "";
    }
  }
}
// useStore 可以是 useUser、useCart 之类的任何东西
// 第一个参数是应用程序中 store 的唯一 id
export default defineStore('main', {
state: () => {
    let audio: any;
    return {
      isAdmin: true,
      gonlishu: storage("gonlishu") || 0,
      ttsConfig: storage('ttsConfig'),
      voiceList: storage('voiceList'),
      nameList: storage('nameList'),
      fileUrl: storage('fileUrl') || 'C:/xiaoxuebao/',
      gradeList: ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级', '初一', '初二', '初三'],
      unitList: [{ t: '一单元', v: 1 },
      { t: '二单元', v: 2 },
      { t: '三单元', v: 3 },
      { t: '四单元', v: 4 },
      { t: '五单元', v: 5 },
      { t: '六单元', v: 6 },
      { t: '七单元', v: 7 },
      { t: '八单元', v: 8 },
      { t: '九单元', v: 9 },
      { t: '十单元', v: 10 },
      { t: '十一单元', v: 11 }],
      nianji: [{ t: '一年级', v: 1 },
      { t: '二年级', v: 2 },
      { t: '三年级', v: 3 },
      { t: '四年级', v: 4 },
      { t: '五年级', v: 5 },
      { t: '六年级', v: 6 },
      { t: '初一', v: 7 },
      { t: '初二', v: 8 },
      { t: '初三', v: 9 }],
      screenList: [],
      isScreen: false,
      isConfig: false,//全局设置
      play: {
        url: "",
      },
      heji: {},
      isPic: '',
      audio: audio,
      showFanyi: false,
      rDetail: {
        isRoter: true,
        msg: ''
      }
    }
  },
  actions: {
    
  },
})