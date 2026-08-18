<template>
  <div v-for="(item, index) in items" :key="index" :class="[
      Array.isArray(props.class) ? props.class.join(' ') : props.class,
      'flex-line hand ai-c mr10'
    ]" :style="{ cursor: item.disabled ? 'not-allowed' : 'pointer' }" @click="handleClick(item)">
    <div :class="iconClass">
      <svg :class="iconClass" :style="{ fill: itemColor(item) }" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
        <!-- 未选中：空心圆 -->
        <path v-if="isSelected(item)"
          d="M512 938.666667C276.352 938.666667 85.333333 747.648 85.333333 512S276.352 85.333333 512 85.333333s426.666667 191.018667 426.666667 426.666667-191.018667 426.666667-426.666667 426.666667z m0-85.333334a341.333333 341.333333 0 1 0 0-682.666666 341.333333 341.333333 0 0 0 0 682.666666z m0-128a213.333333 213.333333 0 1 1 0-426.666666 213.333333 213.333333 0 0 1 0 426.666666z">
        </path>
        <!-- 选中：实心圆 -->
        <path v-else d="M512 938.666667a426.666667 426.666667 0 1 1 426.666667-426.666667 426.666667 426.666667 0 0 1-426.666667 426.666667z m0-768a341.333333 341.333333 0 1 0 341.333333 341.333333 341.333333 341.333333 0 0 0-341.333333-341.333333z"></path>
      </svg>
    </div>
    <div v-if="item.label" :style="{ color: itemColor(item) }" class="ml5">
      <slot :item="{ ...item, index }">{{ item.label }}</slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, toRefs } from 'vue'

// 定义选项类型
interface RadioOption {
  label?: string | number
  value?: unknown
  disabled?: boolean
  [key: string]: any
}

const props = defineProps({
  data: {
    type: Array as () => (string | number | RadioOption)[],
    default: () => []
  },
  color: {
    type: [Array, String],
    default: () => ['#3699ff', '#888888']
  },
  class: [Array, String],
  icon: {
    type: [Array, String],
    default: 'w-20 h-20'
  },
  label: {
    type: String,
    default: ''
  },
  disabled: {
    type: Boolean,
    default: false
  },
  props: {
    type: [String, Object, Array],
    default: ''
  },
  exclude: {
    type: Array as () => unknown[],
    default: () => []
  }
})

const modelValue = defineModel<unknown>({
  default: ''
})

const emit = defineEmits<{
  (e: 'change', value: unknown): void
}>()

// 解构 props，避免响应式陷阱（非必须，但推荐）
const { data, exclude, props: propMapping, disabled: globalDisabled } = toRefs(props)

// 缓存 exclude 为 Set，提升查找性能
const excludeSet = computed(() => new Set(exclude.value.map(String)))

// 解析 props 映射（如 "name,id" → { label: 'name', value: 'id' }）
const mapping = computed(() => {
  if (typeof propMapping.value === 'string' && propMapping.value) {
    const [labelKey, valueKey = labelKey] = propMapping.value.split(',').map(s => s.trim())
    return { label: labelKey, value: valueKey }
  } else if (typeof propMapping.value === 'object' && propMapping.value !== null) {
    return { label: propMapping.value.label || 'label', value: propMapping.value.value || 'value' }
  }
  return { label: 'label', value: 'value' }
})

// 生成标准化的 items 列表
const items = computed<RadioOption[]>(() => {
  if (data.value.length > 0) {
    return data.value.map(item => {
      if (typeof item === 'string' || typeof item === 'number') {
        const strItem = String(item)
        const disabled = excludeSet.value.has(strItem)
        return { label: item, value: item, disabled }
      } else {
        const value = item[mapping.value.value]
        const strValue = String(value)
        const disabled = item.disabled || excludeSet.value.has(strValue)
        return {
          ...item,
          label: item[mapping.value.label] ?? value,
          value,
          disabled
        }
      }
    })
  } else {
    // 无 data 时，渲染单个开关（类似 boolean toggle）
    return [{ label: props.label, value: true, disabled: globalDisabled.value }]
  }
})

// 判断是否选中
const isSelected = (item: RadioOption) => {
  if (data.value.length > 0) {
    return String(modelValue.value) === String(item.value)
  } else {
    return Boolean(modelValue.value)
  }
}

// 获取颜色
const itemColor = (item: RadioOption) => {
  const colors = Array.isArray(props.color) ? props.color : [props.color, '#888888']
  return isSelected(item) ? colors[0] : colors[1]
}

// 点击处理
const handleClick = (item: RadioOption) => {
  if (globalDisabled.value || item.disabled) return

  const newValue = data.value.length > 0 ? item.value : true
  modelValue.value = newValue
  emit('change', newValue)
}

// 图标 class 处理
const iconClass = computed(() => {
  return typeof props.icon === 'string' ? props.icon : props.icon.join(' ')
})
</script>

