function getVoiceList() {
  let list: any = [
    { label: '英(英式)', value: 'en-GB', list: [] },
    { label: '英(美式)', value: 'en-US', list: [] },
    { label: '中文', value: 'zh-CN', list: [] },
  ];
  const voices: any = [
    { lable: "晓晓", value: "zh-CN-XiaoxiaoNeural" },
    { lable: "晓依", value: "zh-CN-XiaoyiNeural" },
    { lable: "云嘉", value: "zh-CN-YunjianNeural" },
    { lable: "云溪", value: "zh-CN-YunxiNeural" },
    { lable: "云夏", value: "zh-CN-YunxiaNeural" },
    { lable: "云阳", value: "zh-CN-YunyangNeural" },
    { lable: "艾娃(多人)", value: "en-US-AvaMultilingualNeural" },
    { lable: "安德鲁(多人)", value: "en-US-AndrewMultilingualNeural" },
    { lable: "艾玛(多人)", value: "en-US-EmmaMultilingualNeural" },
    { lable: "布莱恩(多人)", value: "en-US-BrianMultilingualNeural" },
    { lable: "艾娃", value: "en-US-AvaNeural" },
    { lable: "安德鲁", value: "en-US-AndrewNeural" },
    { lable: "艾玛", value: "en-US-EmmaNeural" },
    { lable: "布莱恩", value: "en-US-BrianNeural" },
    { lable: "安娜", value: "en-US-AnaNeural" },
    { lable: "阿里亚", value: "en-US-AriaNeural" },
    { lable: "克里斯多夫", value: "en-US-ChristopherNeural" },
    { lable: "艾瑞克", value: "en-US-EricNeural" },
    { lable: "盖伊", value: "en-US-GuyNeural" },
    { lable: "詹妮", value: "en-US-JennyNeural" },
    { lable: "米歇尔", value: "en-US-MichelleNeural" },
    { lable: "罗杰", value: "en-US-RogerNeural" },
    { lable: "斯特凡", value: "en-US-SteffanNeural" },
    { lable: "莉比", value: "en-GB-LibbyNeural" },
    { lable: "梅齐", value: "en-GB-MaisieNeural" },
    { lable: "瑞安", value: "en-GB-RyanNeural" },
    { lable: "索尼亚", value: "en-GB-SoniaNeural" },
    { lable: "托马斯", value: "en-GB-ThomasNeural" },
  ]
  const categories: any = {
    News: '新闻',
    Novel: '小说',
    Cartoon: '卡通',
    Sports: '娱乐',
    Conversation: '自由交谈',
    Copilot: '客服',
    General: '普通',
  }

  const Persona: any = {
    "Warm": "温暖的",
    "Lively": "活泼的",
    "Passion": "激情的",
    "Sunshine": "阳光的",
    "Cute": "可爱的",
    "Professional": "专业的",
    "Reliable": "可信赖的",
    "Expressive": "富于表情的",
    "Caring": "充满关爱",
    "Pleasant": "愉快的",
    "Friendly": "亲切的",
    "Confident": "自信的",
    "Authentic": "传统的",
    "Honest": "坦诚直率",
    "Cheerful": "欢快开朗",
    "Clear": "清晰晴朗",
    "Conversational": "口语的",
    "Approachable": "亲切友善的",
    "Casual": "休闲的",
    "Sincere": "真诚的",
    "Positive": "乐观的",
    "Authority": "专家",
    "Rational": "理智的",
    "Considerate": "体贴谨慎",
    "Comfort": "舒服舒适",
  }
  return fetch('https://speech.platform.bing.com/consumer/speech/synthesize/readaloud/voices/list?trustedclienttoken=6A5AA1D4EAFF4E9FB37E23D68491D6F4').then(data => data.json()).then(data => {
    data.filter(v => ['en-GB', 'en-US', 'zh-CN'].includes(v.Locale)).forEach(item => {
      let curr = list.find(f => f.value == item.Locale);
      curr.list.push({
        name: (voices.find(v => v.value == item.ShortName)?.lable || '无名') + `(${item.Gender == 'Female' ? '女' : '男'})`,
        sex: item.Gender == 'Female' ? '女' : '男',
        value: item.ShortName,
        contentCategories: item.VoiceTag.ContentCategories.map(v => { return { value: v.trim(), label: categories[v.trim()] } }),
        voicePersonalities: item.VoiceTag.VoicePersonalities.map(v => { return { value: v.trim(), label: Persona[v.trim()] } }),
        lang: curr.label
      })
    })
    return list
  })
}

export default {
  voices:getVoiceList
}