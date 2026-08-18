<template>
  <section @click.stop="openDropdown">
    <!-- 输入框区域 -->
    <div ref="inputRef" class="b-d ra-4 pl8 pr6 flex ai-c" @mouseover="onOver(1)" @mouseout="onOver(2)" :class="dateClass">
      <input type="text" :value="displayValue" :placeholder="placeholder" :disabled="isDisabled" class="outline flex-1 bc-t ra-4 w-all fs-init h-all bl-0" readonly />
      <!-- <span v-if="props.clear && !isDisabled && (mvalue || endValue)" class="ym-picker__clear" @click.stop="handleClear">×</span> -->
      <svg style="fill:#ccc" v-if="props.clear && !isDisabled && (mvalue || endValue)&&isClear" @click.stop="handleClear" class="w-20 h-20 hand iconfix close" viewBox="0 0 1024 1024">
        <path
          d="M512 102.4a409.6 409.6 0 1 0 409.6 409.6 409.6 409.6 0 0 0-409.6-409.6z m181.248 518.144a51.2 51.2 0 0 1-72.704 72.704L512 584.192l-108.544 109.056a51.2 51.2 0 0 1-72.704-72.704L439.808 512 330.752 403.456a51.2 51.2 0 0 1 72.704-72.704L512 439.808l108.544-109.056a51.2 51.2 0 0 1 72.704 72.704L584.192 512z">
        </path>
      </svg>
      <svg v-else class="wi-15 w-15 h-15 hi-15" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M175.36 960C125.696 960 64 894.016 64 840.64V320h896v513.024c1.152 54.592-65.152 126.976-116.16 126.976H175.424zM768 0v128h-128l-0.256-128H384v128H256V0H169.92C75.904 0 0 90.496 0 202.24v619.52C0 933.568 75.904 1024 169.92 1024h684.096C948.096 1024 1024 933.632 1024 821.76V202.24C1024 91.904 948.032 0 854.016 0H768zM192 832h128v-128H192v128z m0-256h128V448H192v128z m256 0h128V448H448v128z m256 0h128V448h-128v128z m0 256h128v-128h-128v128z m-256 0h128v-128H448v128z"
          p-id="26005" fill="#dbdbdb"></path>
      </svg>
    </div>

    <!-- 下拉面板 -->
    <Teleport to="body" :disabled="!dropdownVisible">
      <div v-if="dropdownVisible" class="ym-picker__dropdown" :style="dropdownStyle" @click.stop @mousedown.stop>
        <!-- 双选模式 -->
        <div v-if="props.twin" class="ym-picker__range">
          <!-- 开始面板 -->
          <div class="ym-picker__panel">
            <div class="ym-picker__panel-header">
              <button @click.stop="navigatePanel('start', -1)" class="ym-picker__btn w-23 h-23 flex ai-c jc-c ra-5">
                <svg viewBox="0 0 1024 1024" class="w-12 h-12">
                  <path d="M264.7 555l387.1 387.2c23.7 23.8 62.3 23.8 86.1 0l21.4-21.5c23.8-23.8 23.8-62.3 0-86L436.7 512l322.6-322.6c23.8-23.8 23.8-62.3 0-86l-21.4-21.5c-23.8-23.8-62.3-23.8-86.1 0L264.7 469c-23.8 23.7-23.8 62.3 0 86z" fill="#999"></path>
                </svg>
              </button>
              <span class="ym-picker__panel-title" :class="{ 'clickable': props.type === 'month' }" @click.stop="toggleViewMode('start')">
                {{ getPanelTitle('start') }}
              </span>
              <button @click.stop="navigatePanel('start', 1)" class="ym-picker__btn w-23 h-23 flex ai-c jc-c ra-5">
                <svg viewBox="0 0 1024 1024" class="w-12 h-12">
                  <path d="M759.3 469L372.2 81.8c-23.7-23.8-62.3-23.8-86.1 0l-21.4 21.5c-23.8 23.8-23.8 62.3 0 86L587.3 512 264.7 834.6c-23.8 23.8-23.8 62.3 0 86l21.4 21.5c23.8 23.8 62.3 23.8 86.1 0L759.3 555c23.8-23.7 23.8-62.3 0-86z" fill="#999"></path>
                </svg>
              </button>
            </div>
            <!-- 年份面板 -->
            <div v-if="startViewMode === 'year'" class="ym-picker__grid">
              <span v-for="y in startYears" :key="y" :class="['ym-picker__cell', { active: isSelectedYear(y, 'start'), disabled: isDateDisabled(y, null, 'start') }]" @click.stop="selectYear(y, 'start')">{{ y }}</span>
            </div>
            <!-- 月份面板 -->
            <div v-else class="ym-picker__grid ym-picker__grid-month">
              <span v-for="(m, idx) in MONTHS" :key="idx" :class="['ym-picker__cell', { active: isSelectedMonth(idx + 1, 'start'), disabled: isDateDisabled(startPanelYear, idx + 1, 'start') }]" @click.stop="selectMonth(idx + 1, 'start')">{{ m }}</span>
            </div>
          </div>

          <!-- <span class="ym-picker__separator">至</span> -->

          <!-- 结束面板 -->
          <div class="ym-picker__panel">
            <div class="ym-picker__panel-header">
              <button @click.stop="navigatePanel('end', -1)" class="ym-picker__btn w-23 h-23 flex ai-c jc-c ra-5">
                <svg viewBox="0 0 1024 1024" class="w-12 h-12">
                  <path d="M264.7 555l387.1 387.2c23.7 23.8 62.3 23.8 86.1 0l21.4-21.5c23.8-23.8 23.8-62.3 0-86L436.7 512l322.6-322.6c23.8-23.8 23.8-62.3 0-86l-21.4-21.5c-23.8-23.8-62.3-23.8-86.1 0L264.7 469c-23.8 23.7-23.8 62.3 0 86z" fill="#999"></path>
                </svg>
              </button>
              <span class="ym-picker__panel-title" :class="{ 'clickable': props.type === 'month' }" @click.stop="toggleViewMode('end')">
                {{ getPanelTitle('end') }}
              </span>
              <button @click.stop="navigatePanel('end', 1)" class="ym-picker__btn w-23 h-23 flex ai-c jc-c ra-5">
                <svg viewBox="0 0 1024 1024" class="w-12 h-12">
                  <path d="M759.3 469L372.2 81.8c-23.7-23.8-62.3-23.8-86.1 0l-21.4 21.5c-23.8 23.8-23.8 62.3 0 86L587.3 512 264.7 834.6c-23.8 23.8-23.8 62.3 0 86l21.4 21.5c23.8 23.8 62.3 23.8 86.1 0L759.3 555c23.8-23.7 23.8-62.3 0-86z" fill="#999"></path>
                </svg>
              </button>
            </div>
            <div v-if="endViewMode === 'year'" class="ym-picker__grid">
              <span v-for="y in endYears" :key="y" :class="['ym-picker__cell', { active: isSelectedYear(y, 'end'), disabled: isDateDisabled(y, null, 'end') }]" @click.stop="selectYear(y, 'end')">{{ y }}</span>
            </div>
            <div v-else class="ym-picker__grid ym-picker__grid-month">
              <span v-for="(m, idx) in MONTHS" :key="idx" :class="['ym-picker__cell', { active: isSelectedMonth(idx + 1, 'end'), disabled: isDateDisabled(endPanelYear, idx + 1, 'end') }]" @click.stop="selectMonth(idx + 1, 'end')">{{ m }}</span>
            </div>
          </div>
        </div>

        <!-- 单选模式 -->
        <div v-else class="ym-picker__panel">
          <div class="ym-picker__panel-header">
            <button @click.stop="navigatePanel('single', -1)" class="ym-picker__btn w-23 h-23 flex ai-c jc-c ra-5">
              <svg viewBox="0 0 1024 1024" class="w-12 h-12">
                <path d="M264.7 555l387.1 387.2c23.7 23.8 62.3 23.8 86.1 0l21.4-21.5c23.8-23.8 23.8-62.3 0-86L436.7 512l322.6-322.6c23.8-23.8 23.8-62.3 0-86l-21.4-21.5c-23.8-23.8-62.3-23.8-86.1 0L264.7 469c-23.8 23.7-23.8 62.3 0 86z" fill="#999"></path>
              </svg>
            </button>
            <span class="ym-picker__panel-title" :class="{ 'clickable': props.type === 'month' }" @click.stop="toggleViewMode('single')">
              {{ getPanelTitle('single') }}
            </span>
            <button @click.stop="navigatePanel('single', 1)" class="ym-picker__btn w-23 h-23 flex ai-c jc-c ra-5">
              <svg viewBox="0 0 1024 1024" class="w-12 h-12">
                <path d="M759.3 469L372.2 81.8c-23.7-23.8-62.3-23.8-86.1 0l-21.4 21.5c-23.8 23.8-23.8 62.3 0 86L587.3 512 264.7 834.6c-23.8 23.8-23.8 62.3 0 86l21.4 21.5c23.8 23.8 62.3 23.8 86.1 0L759.3 555c23.8-23.7 23.8-62.3 0-86z" fill="#999"></path>
              </svg>
            </button>
          </div>
          <div v-if="singleViewMode === 'year'" class="ym-picker__grid">
            <span v-for="y in singleYears" :key="y" :class="['ym-picker__cell', { active: isSelectedYear(y, 'single'), disabled: isDateDisabled(y, null, 'single') }]" @click.stop="selectYear(y, 'single')">{{ y }}</span>
          </div>
          <div v-else class="ym-picker__grid ym-picker__grid-month">
            <span v-for="(m, idx) in MONTHS" :key="idx" :class="['ym-picker__cell', { active: isSelectedMonth(idx + 1, 'single'), disabled: isDateDisabled(singlePanelYear, idx + 1, 'single') }]" @click.stop="selectMonth(idx + 1, 'single')">{{ m }}</span>
          </div>
        </div>
      </div>
    </Teleport>
  </section>
</template>

<script setup type="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
// 年，与月 选择组件
const props = defineProps({
  // year: 纯年选择模式，month：年月选择模式
  type: { type: String, default: 'month' },
  //外部样式
  class: { type: String, default: '' },
  // 输入框尺寸，支持 small、big 或任意 Tailwind 大小类
  size: { type: String, default: 'small' },
  // 禁止选择的日期区间，支持多种格式：
  section: { type: [Array, Number, String], default: '' },
  //是否显示清空按钮
  clear: { type: Boolean, default: false },
  //是否为双选模式，双选模式会有两个独立的面板分别选择开始和结束时间，且选完结束时间后才会关闭面板
  twin: { type: Boolean, default: false },
  placeholder: { type: String, default: '请选择日期' },
  format: { type: String, default: 'yyyy-MM' },
  labelformat: { type: String, default: '' },
  // 是否禁用组件，支持布尔值、数字（0/1）和字符串（"true"/"false"）
  disabled: { type: [Boolean, Number, String], default: false }
})

const mvalue = defineModel({ type: [String, Number, Object], default: '' })
const end = defineModel('end', { type: [String, Number, Object], default: '' })
const emit = defineEmits(['change'])

const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

const dropdownVisible = ref(false)
const inputRef = ref(null)
const dropdownStyle = ref({})

// 面板状态
const startPanelYear = ref(new Date().getFullYear())
const endPanelYear = ref(new Date().getFullYear())
const singlePanelYear = ref(new Date().getFullYear())
// 面板视图模式：'year' 或 'month'
const startViewMode = ref(props.type === 'year' ? 'year' : 'month')
const endViewMode = ref(props.type === 'year' ? 'year' : 'month')
const singleViewMode = ref(props.type === 'year' ? 'year' : 'month')

const endValue = computed(() => end.value || '')
const isDisabled = computed(() => props.disabled === true || props.disabled === 'true' || props.disabled === 1)

const displayValue = computed(() => {
  let fmt = props.type === 'year' ? 'yyyy' : (props.labelformat || props.format)

  if (props.twin) {
    const s = formatValue(mvalue.value, fmt)
    const e = formatValue(endValue.value, fmt)
    return (s && e) ? `${s} ~ ${e}` : (s || e || '')
  }
  return formatValue(mvalue.value, fmt)
})

const dateClass = computed(() => {
  let cls = {};
  if (props.size) {
    if (props.size == "small") {
      cls['h-32'] = true;
    }
    else if (props.size == "big") {
      cls['h-38'] = true;
    } else {
      cls[props.size] = true;
    }
  }
  return {
    ...cls,
    'allowed': props.disabled,
    [props.class]: props.class
  }
})

const isClear = ref(false);
function onOver(type) {
  if (type === 1) {
    // 鼠标移入
    isClear.value = true;
  } else {
    // 鼠标移出
    isClear.value = false;
  }
}


// 标题显示逻辑
const getPanelTitle = (panel) => {
  const mode = panel === 'start' ? startViewMode.value : panel === 'end' ? endViewMode.value : singleViewMode.value
  const year = panel === 'start' ? startPanelYear.value : panel === 'end' ? endPanelYear.value : singlePanelYear.value

  if (mode === 'year') {
    const range = getYearRange(year)
    return `${range[0]}年-${range[11]}年`
  }
  return `${year}年`
}

const startYears = computed(() => getYearRange(startPanelYear.value))
const endYears = computed(() => getYearRange(endPanelYear.value))
const singleYears = computed(() => getYearRange(singlePanelYear.value))

// ================= 核心交互逻辑 =================
const handleClickOutside = (e) => {
  const isInsidePicker = e.target.closest('.ym-picker')
  const isInsideDropdown = e.target.closest('.ym-picker__dropdown')
  if (!isInsidePicker && !isInsideDropdown) closeDropdown()
}

const openDropdown = () => {
  if (isDisabled.value) return
  dropdownVisible.value = true
  document.addEventListener('click', handleClickOutside)
  nextTick(() => {
    syncPanelsToValue()
    calcDropdownPosition()
  })
}

const closeDropdown = () => {
  dropdownVisible.value = false
  document.removeEventListener('click', handleClickOutside)
}

// 切换年/月面板视图
const toggleViewMode = (panel) => {
  if (props.type === 'year') return // 纯年模式不切换
  if (panel === 'start') startViewMode.value = startViewMode.value === 'year' ? 'month' : 'year'
  if (panel === 'end') endViewMode.value = endViewMode.value === 'year' ? 'month' : 'year'
  if (panel === 'single') singleViewMode.value = singleViewMode.value === 'year' ? 'month' : 'year'
}

// 面板上下翻页（根据当前视图决定步长）
const navigatePanel = (panel, dir) => {
  const mode = panel === 'start' ? startViewMode.value : panel === 'end' ? endViewMode.value : singleViewMode.value
  const step = mode === 'year' ? 12 : 1
  const yearRef = panel === 'start' ? startPanelYear : panel === 'end' ? endPanelYear : singlePanelYear
  yearRef.value += dir * step
}

// 选择年份
const selectYear = (year, panel) => {
  if (props.type === 'year') {
    // 纯年模式：直接选中并关闭
    handleSelect(`${year}`, panel)
  } else {
    // 年月模式：更新年份并切回月面板
    if (panel === 'start') { startPanelYear.value = year; startViewMode.value = 'month' }
    if (panel === 'end') { endPanelYear.value = year; endViewMode.value = 'month' }
    if (panel === 'single') { singlePanelYear.value = year; singleViewMode.value = 'month' }
  }
}

// 选择月份
const selectMonth = (month, panel) => {
  const year = panel === 'start' ? startPanelYear.value : panel === 'end' ? endPanelYear.value : singlePanelYear.value
  handleSelect(`${year}-${String(month).padStart(2, '0')}`, panel)
}

// 统一处理选中与关闭逻辑
const handleSelect = (val, panel) => {
  if (panel === 'end') {
    end.value = val
    closeDropdown() // twin=true：选完第二个时间直接关闭
  } else {
    mvalue.value = val
    if (!props.twin) closeDropdown() // twin=false：选完直接关闭
  }
  emitChange()
}

const handleClear = () => {
  mvalue.value = ''
  end.value = ''
  emitChange()
}

const emitChange = () => {
  emit('change', { start: mvalue.value, end: end.value })
}
// =================================================

// 高亮计算（直接读取 v-model，无残留）
const isSelectedYear = (year, panel) => {
  const val = panel === 'end' ? end.value : mvalue.value
  if (!val) return false
  const d = parseDate(val)
  return d && d.getFullYear() === year
}

const isSelectedMonth = (month, panel) => {
  const val = panel === 'end' ? end.value : mvalue.value
  if (!val) return false
  const d = parseDate(val)
  const y = panel === 'start' ? startPanelYear.value : panel === 'end' ? endPanelYear.value : singlePanelYear.value
  return d && d.getFullYear() === y && d.getMonth() + 1 === month
}

const isDateDisabled = (year, month, panel) => {
  const section = props.section
  if (section === undefined || section === null || section === '') return false

  const checkDate = new Date(year, month ? month - 1 : 0, 1)
  const baseVal = mvalue.value

  if (typeof section === 'number') {
    if (!baseVal) return false
    const base = parseDate(baseVal)
    return Math.abs(checkDate - base) > section * 86400000
  }

  if (typeof section === 'string') {
    const s = section.trim()
    if (s.includes('&&')) {
      const [start, endStr] = s.split('&&').map(v => parseDate(v.trim()))
      return checkDate < start || checkDate > endStr
    }
    if (s.includes('||')) {
      const [start, endStr] = s.split('||').map(v => parseDate(v.trim()))
      return checkDate > start && checkDate < endStr
    }
    if (s.includes('>')) {
      const limit = parseDate(s.replace('>', '').trim())
      return s.indexOf('>') === 0 ? checkDate <= limit : checkDate < limit
    }
    if (s.includes('<')) {
      const limit = parseDate(s.replace('<', '').trim())
      return s.indexOf('<') === 0 ? checkDate >= limit : checkDate > limit
    }
  }

  if (Array.isArray(section)) {
    const key = month ? `${year}-${String(month).padStart(2, '0')}` : `${year}`
    return section.some(item => {
      const d = parseDate(item)
      const k = d.getMonth ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` : `${d.getFullYear()}`
      return key === k
    })
  }
  return false
}

// 工具函数
const formatValue = (value, fmt) => {
  if (!value) return ''
  const d = parseDate(value)
  if (!d || isNaN(d.getTime())) return String(value)
  let res = fmt
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  res = res.replace(/yyyy/g, y).replace(/MM/g, m).replace(/M/g, d.getMonth() + 1).replace(/yy/g, String(y).slice(-2))
  return res
}

const parseDate = (value) => {
  if (value instanceof Date) return value
  if (typeof value === 'number') return new Date(value)
  const parts = String(value).split(/[-/]/)
  return new Date(parseInt(parts[0]), parseInt(parts[1] || 1) - 1, parseInt(parts[2] || 1))
}

const getYearRange = (center) => {
  const start = Math.floor(center / 12) * 12
  return Array.from({ length: 12 }, (_, i) => start + i)
}

const syncPanelsToValue = () => {
  const mode = props.type === 'year' ? 'year' : 'month'
  startViewMode.value = mode
  endViewMode.value = mode
  singleViewMode.value = mode

  if (mvalue.value) {
    const d = parseDate(mvalue.value)
    if (d && !isNaN(d.getTime())) {
      startPanelYear.value = d.getFullYear()
      singlePanelYear.value = d.getFullYear()
    }
  }
  if (end.value && props.twin) {
    const d = parseDate(end.value)
    if (d && !isNaN(d.getTime())) endPanelYear.value = d.getFullYear()
  }
}

const calcDropdownPosition = () => {
  if (!inputRef.value) return
  const rect = inputRef.value.getBoundingClientRect()
  dropdownStyle.value = {
    top: `${rect.bottom + window.scrollY + 4}px`,
    left: `${rect.left + window.scrollX}px`,
    width: `${Math.max(rect.width, props.twin ? 520 : 260)}px`
  }
}

watch([() => mvalue.value, () => end.value], () => {
  if (dropdownVisible.value) syncPanelsToValue()
})

onMounted(() => {
  window.addEventListener('resize', calcDropdownPosition);
  calcDropdownPosition();
})
onUnmounted(() => {
  window.removeEventListener('resize', calcDropdownPosition)
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style lang="less">
.iconfix {
  &:hover {
    fill: #409eff !important;
  }
}
.ym-picker {
  position: relative;
  display: inline-block;
  font-size: 14px;
  user-select: none;
}
.ym-picker.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.ym-picker__input-wrapper {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  transition: border-color 0.2s;
  cursor: pointer;
}
.ym-picker__input-wrapper:hover {
  border-color: #409eff;
}
.ym-picker__input {
  flex: 1;
  padding: 8px 30px 8px 12px;
  border: none;
  outline: none;
  background: transparent;
  font-size: inherit;
  color: #606266;
  cursor: pointer;
}
.ym-picker__input:disabled {
  cursor: not-allowed;
  color: #c0c4cc;
}
.ym-picker__clear {
  position: absolute;
  right: 24px;
  cursor: pointer;
  color: #c0c4cc;
  font-size: 16px;
  line-height: 1;
}
.ym-picker__clear:hover {
  color: #909399;
}
.ym-picker__arrow {
  position: absolute;
  right: 8px;
  font-size: 12px;
  color: #c0c4cc;
  pointer-events: none;
}

.ym-picker__dropdown {
  position: absolute;
  z-index: 2000;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  padding: 12px;
  box-sizing: border-box;
}
.ym-picker__range {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}
/* .ym-picker__separator { display: flex; align-items: center; color: #909399; font-size: 14px; padding: 36px 0; } */
.ym-picker__panel {
  flex: 1;
  min-width: 200px;
}
.ym-picker__panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0 8px;
  border-bottom: 1px solid #ebeef5;
}
.ym-picker__panel-title {
  font-weight: 500;
  color: #303133;
}
.ym-picker__panel-title.clickable {
  cursor: pointer;
}
.ym-picker__panel-title.clickable:hover {
  color: #409eff;
}
.ym-picker__btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #606266;
  font-size: 14px;
}
.ym-picker__btn:hover {
  background: #ecf5ff;
  color: #409eff;
}

.ym-picker__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding: 12px 0;
}
.ym-picker__cell {
  padding: 10px 0;
  text-align: center;
  cursor: pointer;
  border-radius: 4px;
  color: #606266;
  transition: all 0.2s;
  font-size: 13px;
}
.ym-picker__cell:hover {
  background: #ecf5ff;
  color: #409eff;
}
.ym-picker__cell.active {
  background: #409eff;
  color: #fff;
  font-weight: 500;
}
.ym-picker__cell.disabled {
  color: #c0c4cc;
  cursor: not-allowed;
}
.ym-picker__cell.disabled:hover {
  background: transparent;
  color: #c0c4cc;
}

.size-small .ym-picker__input {
  padding: 6px 30px 6px 10px;
  font-size: 13px;
}
.size-medium .ym-picker__input {
  padding: 10px 34px 10px 14px;
  font-size: 14px;
}
.size-large .ym-picker__input {
  padding: 12px 36px 12px 16px;
  font-size: 16px;
}
</style>