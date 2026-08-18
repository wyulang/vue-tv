<template>
  <section ref="slider" @mouseover="changeOver('over')" @mouseout="changeOver('out')" :class="styleClass.bc" class="rel _slider">
    <!-- 左滑块（min） -->
    <div ref="minDom" :class="tipType" class="abs w1 h1 zi-160 hand">
      <div :style="styleClass.radius" @touchstart.passive="minChangeStart" @mousedown="minChangeStart" class="abs absc">
        <div v-show="tipShow" class="abs at-32 ra-4 bc-0 absl fc-fff fs-12 ai-c jc-c pp5">
          <span>{{ formatTip(config.minValue) }}</span>
          <span class="w-6 h-6 bc-0 abs absl" style="bottom: -2px; transform: translateX(-50%) rotate(45deg)"></span>
        </div>
      </div>
    </div>

    <!-- 选中区域 -->
    <article ref="selectSlider" :style="styleClass.ht" :class="styleClass.hc" class="h-all zi-110 abs"></article>

    <!-- 间断点 (stops) -->
    <div :style="rangeStyle" class="abs zi-110 flex ai-c jc-b">
      <div :class="config.vertical ? 'absl' : 'abst'" class="h-all abs ab0 ra-100 bc-fff" v-for="(pos, i) in stopsList" :key="'stop-' + i" :style="{ ...styleClass.stops, ...getStopStyle(pos) }"></div>
    </div>

    <!-- 标记点 (marks) -->
    <div :style="rangeStyle" class="abs zi-120 flex ai-c jc-b">
      <div :class="{'absl': config.vertical,'abst': !config.vertical,[mark.cb]:true}" class="h-all abs ab0 ra-100" v-for="(mark, i) in markList" :key="'mark-' + i" :style="{ ...styleClass.stops, ...getStopStyle(mark.positionPx), backgroundColor: mark.sb }">
        <span v-if="config.vertical" :style="mark.style" :class="mark.class" class="abs absl nowrap">{{ mark.label }}</span>
        <span v-else :style="mark.style" :class="mark.class" class="abs absl nowrap">{{ mark.label }}</span>
      </div>
    </div>

    <!-- 右滑块（max，仅双滑块） -->
    <div v-show="ps.twin" ref="maxDom" :class="tipType" class="abs w1 h1 zi-160 hand">
      <div :style="styleClass.radius" @touchstart.passive="maxChangeStart" @mousedown="maxChangeStart" class="abs absc">
        <div v-show="tipShow" class="abs at-32 ra-4 bc-0 absl tips fc-fff fs-12 ai-c jc-c pp5">
          <span>{{ formatTip(config.maxValue) }}</span>
          <span class="w-6 h-6 bc-0 abs absl" style="bottom: -2px; transform: translateX(-50%) rotate(45deg)"></span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
// 使用方法
// <slider step="1" :marks="[{value:5,label:'5分',bc:'bc-danger'},{value:18,label:'18分',class:'fs-12'}]"
//  max="50" min="-10" size="20px" twin class="w-500 ra-5 bc-e h-10"></slider>

const ps = defineProps({
  // 默认高30 宽100
  class: { type: String, default: "h-30 w-100" },
  // 是否显示tooltip always（一直显示）/never（不显示）/hover（鼠标经过显示）
  tip: { type: String, default: "hover" },
  // 格式化tip 如 30分
  formatTip: { type: Function, default: v => v },
  // 最大值
  min: { type: [Number, String], default: 0 },
  // 最小值
  max: { type: [Number, String], default: 100 },
  // 步长
  step: { type: [Number, String], default: "" },
  // 禁用
  disabled: { type: Boolean, default: false },
  // 是否显示间断点
  stops: { type: Boolean, default: false },
  // 区间值 双滑块 开始与结果
  twin: { type: Boolean, default: false },
  // 滑动(拖动时区断点之前 滑动)
  range: { type: Boolean, default: false },
  // 选中颜色
  color: { type: String, default: '#3699ff' },
  // 圆圈大小 拖动 取高度的多少分之一 1/3
  size: { type: [String, Number], default: 3 },
  // [{value:5,label:'5分'},{value:18,label:'18分',style,class,bc}]   style: 【18分】自定义样式  class: 【18分】自定义类名  bc: 【圆点】背景颜色或类名
  marks: {
    type: Array as () => Array<{ value: number | string; label: string; style?: Record<string, any>; class?: string; bc?: string }>,
    default: () => []
  }
})

const emit = defineEmits(['change'])
const mvalue = defineModel<number | number[] | string>({ default: '' })

const slider = ref<HTMLElement | null>(null)
const selectSlider = ref<HTMLElement | null>(null)
const minDom = ref<HTMLElement | null>(null)
const maxDom = ref<HTMLElement | null>(null)

const config = reactive({
  height: 0,
  minValue: 0,
  maxValue: 0,
  isOver: false,
  isMove: false,
  vertical: false,
  counts: 0,        // max - min
  domCounts: 0,     // 可拖动长度（px）
  padSize: 0,       // 滑块直径（px）
  step: 1,
  boxLeft: 0,
  boxTop: 0
})

let currentDragType: 'min' | 'max' | null = null

// ================== 拖拽逻辑 ==================
function minChangeStart(e: MouseEvent | TouchEvent) {
  if (ps.disabled) return
  e.preventDefault()
  startDrag('min', e)
}

function maxChangeStart(e: MouseEvent | TouchEvent) {
  if (ps.disabled) return
  e.preventDefault()
  startDrag('max', e)
}

function startDrag(type: 'min' | 'max', e: Event) {
  if (!slider.value) return
  const rect = slider.value.getBoundingClientRect()
  config.boxLeft = rect.left
  config.boxTop = rect.top
  config.isMove = true
  currentDragType = type

  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('touchmove', onMouseMove, { passive: false })
  document.addEventListener('mouseup', onMouseUp)
  document.addEventListener('touchend', onMouseUp)
}

function onMouseMove(e: MouseEvent | TouchEvent) {
  if (!config.isMove || !currentDragType || !slider.value) return

  const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
  const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY

  let ratio: number
  if (config.vertical) {
    // 🔄 垂直模式：顶部 = max，底部 = min
    const rawY = clientY - config.boxTop
    const clampedY = Math.max(0, Math.min(rawY, config.domCounts))
    const pixelFromBottom = config.domCounts - clampedY
    ratio = config.domCounts === 0 ? 0 : pixelFromBottom / config.domCounts
  } else {
    // 横向模式：左 = min，右 = max
    const rawX = clientX - config.boxLeft
    const clampedX = Math.max(0, Math.min(rawX, config.domCounts))
    ratio = config.domCounts === 0 ? 0 : clampedX / config.domCounts
  }

  let value = Number(ps.min) + ratio * config.counts

  // Step 处理
  if (config.step > 0) {
    const decimals = String(config.step).includes('.') ? String(config.step).split('.')[1].length : 0
    const factor = Math.pow(10, decimals)
    value = Math.round(value * factor / config.step) * config.step / factor
    value = parseFloat(value.toFixed(decimals))
  }

  value = Math.max(Number(ps.min), Math.min(Number(ps.max), value))

  // 更新值
  if (currentDragType === 'min') {
    if (ps.twin && value > config.maxValue) value = config.maxValue
    config.minValue = value
  } else {
    if (ps.twin && value < config.minValue) value = config.minValue
    config.maxValue = value
  }

  updatePosition()
  emitValue()
}

function onMouseUp() {
  config.isMove = false
  currentDragType = null
  if (ps.tip === 'hover') config.isOver = false

  document.removeEventListener('mousemove', onMouseMove)
  document.removeEventListener('touchmove', onMouseMove)
  document.removeEventListener('mouseup', onMouseUp)
  document.removeEventListener('touchend', onMouseUp)
}

// ================== 交互状态 ==================
function changeOver(type: 'over' | 'out') {
  config.isOver = type === 'over' || (ps.tip === 'hover' && config.isMove)
}

const tipShow = computed(() => {
  if (ps.tip === 'always') return true
  if (ps.tip === 'never') return false
  return config.isOver
})

// ================== 更新 UI ==================
function updatePosition() {
  if (!slider.value || !selectSlider.value || !minDom.value) return

  const toPixel = (v: number): number => {
    if (config.counts === 0) return 0
    return ((v - Number(ps.min)) / config.counts) * config.domCounts
  }

  const minPx = toPixel(config.minValue)
  const maxPx = ps.twin ? toPixel(config.maxValue) : minPx

  if (config.vertical) {
    minDom.value.style.bottom = minPx + 'px'
    if (maxDom.value) maxDom.value.style.bottom = maxPx + 'px'

    if (ps.twin) {
      const height = Math.abs(maxPx - minPx)
      const bottom = Math.min(minPx, maxPx)
      selectSlider.value.style.height = height + 'px'
      selectSlider.value.style.bottom = bottom + 'px'
    } else {
      selectSlider.value.style.height = minPx + 'px'
      selectSlider.value.style.bottom = '0px'
    }
    selectSlider.value.style.width = '100%'
  } else {
    minDom.value.style.left = minPx + 'px'
    if (maxDom.value) maxDom.value.style.left = maxPx + 'px'

    if (ps.twin) {
      const width = Math.abs(maxPx - minPx)
      const left = Math.min(minPx, maxPx)
      selectSlider.value.style.width = width + 'px'
      selectSlider.value.style.left = left + 'px'
    } else {
      selectSlider.value.style.width = minPx + 'px'
      selectSlider.value.style.left = '0px'
    }
  }
}

function emitValue() {
  const val = ps.twin ? [config.minValue, config.maxValue] : config.minValue
  mvalue.value = val
  emit('change', val)
}

// ================== 计算属性 ==================
const tipType = computed(() => ({
  [ps.tip + '_tip']: true,
  absl: config.vertical,
  abst: !config.vertical
}))

const rangeStyle = computed(() => ({
  width: config.vertical ? '100%' : config.domCounts + 'px',
  height: config.vertical ? config.domCounts + 'px' : '100%'
}))

const markList = computed(() => {
  const min = Number(ps.min)
  const max = Number(ps.max)
  const range = max - min
  if (range <= 0) return []

  return ps.marks
    .map(m => ({ ...m, value: Number(m.value) }))
    .filter(m => m.value >= min && m.value <= max)
    .map(m => {
      const ratio = (m.value - min) / range
      const positionPx = ratio * config.domCounts;
      let style = m.style;
      let cb = "";
      let sb = "";
      if (!style) {
        style = {};
        if (config.vertical) {
          style.right = config.padSize + 'px';
        } else {
          style.top = config.padSize + 'px';
        }
      }
      if (m.bc) {
        if (m.bc.includes('#')) {
          sb = m.bc;
        } else {
          cb = m.bc;
        }
      } else {
        sb = "#fff";
      }

      return { ...m, positionPx, style, sb, cb };
    })
})

const stopsList = computed(() => {
  if (!ps.stops) return []
  const min = Number(ps.min)
  const max = Number(ps.max)
  const step = config.step
  if (step <= 0 || min >= max) return []

  const stops: number[] = []
  for (let v = min + step; v < max; v += step) {
    const ratio = (v - min) / (max - min)
    stops.push(ratio * config.domCounts)
  }
  return stops
})

function getStopStyle(positionPx: number) {
  return config.vertical ? { bottom: positionPx - (config.height / 3) + 'px' } : { left: positionPx - (config.height / 3) + 'px' }
}

const styleClass = computed(() => {
  let sliders: any = slider.value && getComputedStyle(slider.value) || {}
  const radius = config.padSize + 2;
  let ht = {};
  let hc = {};

  if (config.vertical) {
    if (!ps.twin) {
      ht.borderBottomLeftRadius = sliders.borderTopLeftRadius;
      ht.borderBottomRightRadius = sliders.borderTopLeftRadius;
    }
  } else {
    if (!ps.twin) {
      ht.borderTopLeftRadius = sliders.borderTopLeftRadius;
      ht.borderBottomLeftRadius = sliders.borderBottomLeftRadius;
    }
  }
  if (ps.color.includes('#')) {
    ht.backgroundColor = ps.color;
  } else {
    hc[ps.color] = true;
  }

  return {
    stops: { width: config.height / 1.5 + 'px', height: config.height / 1.5 + 'px' },
    bc: { [ps.class]: true },
    ht,
    hc,
    radius: {
      width: radius + 'px',
      height: radius + 'px',
      borderRadius: radius + 'px',
      backgroundColor: '#fff',
      border: `2px solid ${ps.color.startsWith('#') ? ps.color : '#3699ff'}`
    }
  }
})

// ================== 生命周期 ==================
onMounted(() => {
  nextTick(() => {
    if (!slider.value) return

    const rect = slider.value.getBoundingClientRect()
    config.vertical = rect.height > rect.width
    config.height = config.vertical ? rect.width : rect.height
    config.domCounts = config.vertical ? rect.height : rect.width
    config.counts = Number(ps.max) - Number(ps.min)
    config.step = Math.max(0.0001, Number(ps.step || 1))


    const size = parseFloat(String(ps.size))
    config.padSize = String(ps.size).includes('px') ? size : config.height + config.height / size

    // 初始化值
    let minVal = Number(ps.min)
    let maxVal = ps.twin ? Number(ps.max) : Number(ps.min)

    const val = mvalue.value
    if (val != null && val !== '') {
      if (Array.isArray(val)) {
        minVal = Math.max(Number(ps.min), Math.min(Number(ps.max), Number(val[0] ?? ps.min)))
        maxVal = ps.twin ? Math.max(Number(ps.min), Math.min(Number(ps.max), Number(val[1] ?? ps.max))) : minVal
      } else if (typeof val === 'string') {
        const arr = val.replace(/\s/g, '').replace(/[，\-、\/]/g, ',').split(',').map(Number)
        minVal = Math.max(Number(ps.min), Math.min(Number(ps.max), arr[0] ?? ps.min))
        if (ps.twin && arr[1] != null) {
          maxVal = Math.max(Number(ps.min), Math.min(Number(ps.max), arr[1] ?? ps.max))
        }
      } else if (typeof val === 'number') {
        minVal = Math.max(Number(ps.min), Math.min(Number(ps.max), val))
        maxVal = ps.twin ? Number(ps.max) : minVal
      }
    }

    config.minValue = minVal
    config.maxValue = ps.twin ? maxVal : minVal
    updatePosition()
  })
})

watch(() => mvalue.value, () => {
  if (config.domCounts) nextTick(updatePosition)
}, { deep: true })

onBeforeUnmount(() => {
  onMouseUp()
})
</script>

<style lang="less">
._slider {
  .hover_tip .tips {
    display: none;
  }
  .hover_tip:hover .tips {
    display: inline-flex;
  }
  .never_tip .tips {
    display: none;
  }
  .always_tip .tips {
    display: inline-flex;
  }
}
</style>