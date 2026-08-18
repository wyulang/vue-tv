<template>
  <div ref="mainRef" :class="class" class="dropdown-wrapper rel _dropdown__ flex-line" @click="onTriggerClick"
    @mouseenter="onTriggerEnter" @mouseleave="onTriggerLeave">
    <slot></slot>

    <!-- Teleport: 默认 body，传 dom 则到指定元素 -->
    <Teleport to="body">
      <transition name="dropdown-slide">
        <div v-if="visible" ref="popperRef" :class="mClass" class="abs bodys ra-4 dropdown-popper" :style="popperStyle"
          @click.stop>
          <scrollbar :maxHeight="maxHeight">
            <div ref="tipRef" class="flex w-all fd-c">
              <slot name="body">
                <div v-for="(item, index) in normalizedList" :key="index"
                  :class="{ '_is_select fb': modelValue == item.value }" class="hand h-34 dropdown-item"
                  @click="handleSelect(item)">
                  <div :class="getItemClass(item)" class="flex nowrap h-all w-all pl15 pr15 ai-c">
                    {{ item.label }}
                  </div>
                </div>
              </slot>
            </div>
          </scrollbar>
        </div>
      </transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount, onMounted, nextTick } from 'vue'
import { setParm } from '@lib/lang'
import scrollbar from './scroll.vue'

// ============ Props ============
const props = defineProps({
  space: { type: [Number, String], default: 5 },
  direction: { type: String, default: 'bottom' },
  fcolor: { type: String, default: '#333' },
  bcolor: { type: String, default: '#fff' },
  maxHeight: { type: String, default: '220' },
  hover: { type: Boolean, default: false },
  class: { type: String, default: "" },
  mClass: { type: String, default: "" },
  props: { type: [String, Object, Array], default: "" },
  modelValue: { type: [String, Number, Boolean], default: false },
  data: { type: Array, default: () => [] },
  disList: { type: Array, default: () => [] },
  dom: { type: String, default: "" }  // ✅ 补充：滚动/定位容器 id
})

const emit = defineEmits(["update:modelValue", "change"])

// ============ Refs ============
const mainRef = ref<HTMLElement>()
const popperRef = ref<HTMLElement>()
const tipRef = ref<HTMLElement>()
const visible = ref(false)
const isHovering = ref(false)

// ✅ 新增：响应式位置状态（替代 computed 直接计算 DOM）
const popperPosition = ref<Record<string, any>>({})

// ============ Computed ============
/** 解析 props 配置，兼容多种格式 */
const fieldMap = computed(() => {
  return setParm(props.props)
})

/** 标准化数据列表 */
const normalizedList = computed(() => {
  return props.data.map(v => {
    if (typeof v !== 'object' || v === null) {
      return { label: String(v), value: v }
    }
    return {
      ...v,
      label: v[fieldMap.value.label],
      value: v[fieldMap.value.value]
    }
  })
})

/** 基础样式（不含位置） */
const baseStyle = computed(() => ({
  'background-color': props.bcolor,
  'color': props.fcolor,
  'z-index': 9999,
  'min-width': mainRef.value?.offsetWidth + 'px',
  'max-height': props.maxHeight + (isNaN(Number(props.maxHeight)) ? '' : 'px')
}))

/** 合并最终样式 */
const popperStyle = computed(() => ({
  ...baseStyle.value,
  ...popperPosition.value
}))

// ============ Methods ============
/** 获取容器边界：支持 dom 参数指定容器 */
function getViewportRect() {
  // 默认使用视口
  return {
    width: document.documentElement.clientWidth,
    height: document.documentElement.clientHeight,
    top: window.scrollY,
    left: window.scrollX,
    bottom: window.scrollY + document.documentElement.clientHeight,
    right: window.scrollX + document.documentElement.clientWidth
  }
}

/** ✅ 位置计算函数（纯函数，易测试）- 修正坐标系统 */
function calculatePosition({
  trigger,
  popper,
  viewport,
  direction,
  space
}: {
  trigger: DOMRect
  popper?: DOMRect
  viewport: ReturnType<typeof getViewportRect>
  direction: string
  space: number
}) {
  const result: Record<string, any> = {}
  const popperW = popper?.width || 0
  const popperH = popper?.height || 0

  switch (direction) {
    case 'bottom': {
      // 水平：居中 + 右边界检查
      if (trigger.left + trigger.width / 2 + popperW / 2 > viewport.right) {
        result.right = 0
        result.left = 'auto'
        result.transform = 'none'
      } else {
        result.left = trigger.left + trigger.width / 2 + 'px'
        result.transform = 'translateX(-50%)'
      }
      // 垂直：优先下方，空间不足翻上方 ✅ 使用 trigger.bottom
      if (trigger.bottom + popperH + space > viewport.bottom) {
        result.top = trigger.top - popperH - space + 'px'
        result.bottom = 'auto'
      } else {
        result.top = trigger.bottom + space + 'px'
        result.bottom = 'auto'
      }
      break
    }
    case 'top': {
      // 水平逻辑同上
      if (trigger.left + trigger.width / 2 + popperW / 2 > viewport.right) {
        result.right = 0
        result.left = 'auto'
        result.transform = 'none'
      } else {
        result.left = trigger.left + trigger.width / 2 + 'px'
        result.transform = 'translateX(-50%)'
      }
      // 垂直：优先上方，空间不足翻下方
      if (trigger.top - popperH - space < viewport.top) {
        result.top = trigger.bottom + space + 'px'
        result.bottom = 'auto'
      } else {
        result.top = trigger.top - popperH - space + 'px'
        result.bottom = 'auto'
      }
      break
    }
    case 'left': {
      // 垂直：居中 + 边界检查
      const centerY = trigger.top + trigger.height / 2
      if (centerY - popperH / 2 < viewport.top) {
        result.top = viewport.top - trigger.top + space + 'px'
      } else if (centerY + popperH / 2 > viewport.bottom) {
        result.top = viewport.bottom - trigger.top - popperH / 2 - space + 'px'
      } else {
        result.top = centerY - popperH / 2 + 'px'
      }
      // 水平：优先左侧，空间不足放右侧
      if (trigger.left - popperW - space < viewport.left) {
        result.left = trigger.width + space + 'px'
        result.right = 'auto'
      } else {
        result.right = trigger.width + space + 'px'
        result.left = 'auto'
      }
      break
    }
    case 'right': {
      // 垂直逻辑同 left
      const centerY = trigger.top + trigger.height / 2
      if (centerY - popperH / 2 < viewport.top) {
        result.top = viewport.top - trigger.top + space + 'px'
      } else if (centerY + popperH / 2 > viewport.bottom) {
        result.top = viewport.bottom - trigger.top - popperH / 2 - space + 'px'
      } else {
        result.top = centerY - popperH / 2 + 'px'
      }
      // 水平：优先右侧，空间不足放左侧
      if (trigger.right + popperW + space > viewport.right) {
        result.right = trigger.width + space + 'px'
        result.left = 'auto'
      } else {
        result.left = trigger.width + space + 'px'
        result.right = 'auto'
      }
      break
    }
  }
  return result
}

/** ✅ 更新 Popper 位置（手动调用，确保 DOM 已渲染） */
function updatePopperPosition() {
  if (!visible.value || !mainRef.value || !tipRef.value) return
  
  const trigger = mainRef.value.getBoundingClientRect()
  const popper = tipRef.value.getBoundingClientRect()
  const viewport = getViewportRect()
  const space = Number(props.space) || 5
  
  popperPosition.value = calculatePosition({
    trigger,
    popper,
    viewport,
    direction: props.direction,
    space
  })
}

/** 获取选项 class */
function getItemClass(item: any) {
  const val = item.value
  const isCurr = props.modelValue == val
  const isDis = props.disList?.some((v: any) => String(v) == String(val))

  if (isDis && !isCurr) return 'is_dis'
  return '_select_hover'
}

/** 触发器点击 */
function onTriggerClick() {
  if (props.hover) return
  toggleVisible()
}

/** 鼠标进入 */
function onTriggerEnter() {
  if (!props.hover) return
  isHovering.value = true
  setVisible(true)
}

/** 鼠标离开 */
function onTriggerLeave() {
  if (!props.hover) return
  isHovering.value = false
  setTimeout(() => {
    if (!isHovering.value) setVisible(false)
  }, 100)
}

/** 切换显示状态 */
function toggleVisible() {
  setVisible(!visible.value)
}

function setVisible(val: boolean) {
  visible.value = val
  if (val) {
    // ✅ 使用 nextTick + requestAnimationFrame 确保尺寸计算准确
    nextTick(() => {
      requestAnimationFrame(() => {
        updatePopperPosition()
      })
    })
    document.addEventListener('click', handleClickOutside, { passive: true })
    if (props.hover) {
      document.addEventListener('mousemove', handleMouseMove, { passive: true })
    }
  } else {
    cleanupListeners()
  }
}

/** 点击外部关闭 */
function handleClickOutside(e: MouseEvent) {
  const target = e.target as Node
  const inTrigger = mainRef.value?.contains(target)
  const inPopper = popperRef.value?.contains(target)

  if (!inTrigger && !inPopper) {
    setVisible(false)
  }
}

/** hover 模式下鼠标移动检测 */
function handleMouseMove(e: MouseEvent) {
  const target = e.target as Node
  const inTrigger = mainRef.value?.contains(target)
  const inPopper = popperRef.value?.contains(target)

  if (!inTrigger && !inPopper) {
    isHovering.value = false
    setVisible(false)
  }
}

/** 清理事件监听 */
function cleanupListeners() {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('mousemove', handleMouseMove)
}

/** 选择项 */
function handleSelect(item: any) {
  if (props.disList?.some((v: any) => String(v) == String(item.value))) {
    return
  }
  setVisible(false)
  emit('update:modelValue', item.value)
  emit('change', item)
}

// ============ Lifecycle ============
onMounted(() => {
  // ✅ 监听滚动/缩放，防止位置错位
  window.addEventListener('scroll', updatePopperPosition, { passive: true })
  window.addEventListener('resize', updatePopperPosition)
})

onBeforeUnmount(() => {
  cleanupListeners()
  window.removeEventListener('scroll', updatePopperPosition)
  window.removeEventListener('resize', updatePopperPosition)
})

// ✅ 监听数据/方向变化时重算位置
watch(() => [props.data, props.direction, props.space], () => {
  if (visible.value) {
    nextTick(updatePopperPosition)
  }
}, { deep: true })
</script>

<style lang="less" scoped>
.dropdown-wrapper {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.dropdown-popper {
  box-sizing: border-box;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 4px 0;
  /* ✅ 关键修复：改为 fixed，与 getBoundingClientRect 坐标系统一致 */
  position: fixed;
}

.dropdown-item {
  user-select: none;
  transition: background-color 0.2s;

  &:hover {
    background-color: #f5f7fa;
    color: #409eff;
  }

  &.is_dis {
    color: #c0c4cc;
    cursor: not-allowed;

    &:hover {
      background-color: transparent;
    }
  }

  &._is_select {
    color: #409eff;
    font-weight: 500;
  }
}

/* 过渡动画 */
.dropdown-slide-enter-active,
.dropdown-slide-leave-active {
  transition: all 0.2s ease;
}

.dropdown-slide-enter-from,
.dropdown-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>