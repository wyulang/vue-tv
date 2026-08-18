<template>
  <section v-if="pageCount > 1 || props.all" class="flex ai-c">
    <div v-if="props.all" class="flex nowrap ai-c mr8">共 {{ props.total }} 条</div>

    <Select v-if="props.all" :class="props.selectClass" class="w-100 mr5" v-model="cSize" :data="pageSizeOptions" />

    <!-- 分页按钮 -->
    <div v-for="item in pageItems" :key="`${item.type}-${item.value}`" @click="handlePageClick(item)" class="hand wi-30 pl4 pr4 h-30 flex ai-c jc-c fs-13 ra-4 ml5 page-item" :class="{ 'page-item--active': item.selected }">
      {{ item.label }}
    </div>

    <div v-if="props.all && pageCount > Number(props.pager)" class="flex ml10 nowrap ai-c">
      跳至
      <input v-model="inputPage" @keyup.enter="jumpToPage" @blur="jumpToPage" :class="props.selectClass" class="ipt ipt-small bc-t ra-4 ml5 mr5 wi-50 w-50 centers" type="text" inputmode="numeric" :maxlength="pageCount.toString().length" />
      页
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Select from './Select.vue'

// 分页项类型
type PageItemType = 'prev' | 'next' | 'page' | 'moreprev' | 'morenext'

interface PageItem {
  type: PageItemType
  value: number | string
  label: string
  selected: boolean
}

const props = defineProps({
  size: { type: [Number, String], default: 10 },
  all: { type: Boolean, default: false },
  sizeList: {
    type: [Array, String],
    default: () => [10, 20, 30, 50, 100, 200, 300, 400, 500, 1000, 2000],
  },
  pager: { type: [Number, String], default: 8 },
  total: { type: [Number, String], default: 0 },
  page: { type: [Number, String], default: 1 },
  color: { type: Array as () => [string, string], default: () => ['#222', '#f5f5f5'] },
  active: { type: Array as () => [string, string], default: () => ['#fff', '#409eff'] },
  selectClass: { type: String, default: '' },
})

const emit = defineEmits<{ (e: 'change', page: number): void }>()

// 双向绑定 size
const cSize = defineModel<number | string>('size', {
  type: [Number, String],
  default: 10,
})

// 当前页码（本地响应式）
const cPage = ref(Number(props.page))
const inputPage = ref(String(props.page))

// 计算总页数
const pageCount = computed(() => {
  const total = Number(props.total)
  const size = Number(cSize.value)
  if (total <= 0 || size <= 0) return 1
  return Math.ceil(total / size)
})

// 监听外部 page 变化
watch(() => props.page, (newPage) => {
  const page = Number(newPage)
  if (!isNaN(page) && page >= 1 && page <= pageCount.value) {
    cPage.value = page
    inputPage.value = String(page)
  }
}, { immediate: true })

// 分页选项（条/页）
const pageSizeOptions = computed(() => {
  const list = Array.isArray(props.sizeList) ? props.sizeList : []
  const size = Number(props.size)

  // 确保当前 size 在选项中
  const uniqueList = new Set<number>([size, ...list])
  return Array.from(uniqueList).sort((a, b) => a - b).map((v) => ({ label: `${v}条/页`, value: v }))
})

// 是否显示省略前
const isShowPrevEllipsis = computed(() => {
  return pageCount.value > Number(props.pager) && cPage.value > Math.floor(Number(props.pager) / 2) + 1
})

// 是否显示省略后
const isShowNextEllipsis = computed(() => {
  return (
    pageCount.value > Number(props.pager) &&
    cPage.value <= pageCount.value - Math.floor(Number(props.pager) / 2)
  )
})

// 生成分页按钮
const pageItems = computed<PageItem[]>(() => {
  const items: PageItem[] = []
  const pager = Number(props.pager)
  const current = cPage.value
  const total = pageCount.value

  // 上一页
  items.push({ type: 'prev', value: current - 1, label: '<', selected: false })

  // 首页
  items.push({ type: 'page', value: 1, label: '1', selected: current === 1 })

  if (isShowPrevEllipsis.value) {
    items.push({ type: 'moreprev', value: '•••', label: '•••', selected: false })
  }

  // 中间页码
  if (total <= pager) {
    // 页数少，全部显示
    for (let i = 2; i < total; i++) {
      items.push({ type: 'page', value: i, label: String(i), selected: current === i })
    }
  } else {
    const half = Math.floor(pager / 2)
    let start = current - half
    let end = current + half

    if (start < 2) {
      end += 2 - start
      start = 2
    }
    if (end > total - 1) {
      start -= end - (total - 1)
      end = total - 1
    }

    start = Math.max(2, start)
    end = Math.min(total - 1, end)

    for (let i = start; i <= end; i++) {
      items.push({ type: 'page', value: i, label: String(i), selected: current === i })
    }
  }

  // 末页（如果总页 > 1）
  if (total > 1) {
    if (isShowNextEllipsis.value) {
      items.push({ type: 'morenext', value: '•••', label: '•••', selected: false })
    }
    items.push({ type: 'page', value: total, label: String(total), selected: current === total })
  }

  // 下一页
  items.push({ type: 'next', value: current + 1, label: '>', selected: false })

  return items
})

// 处理分页点击
function handlePageClick(item: PageItem) {
  let newPage: number

  switch (item.type) {
    case 'page':
      newPage = Number(item.value)
      break
    case 'prev':
      newPage = cPage.value - 1
      break
    case 'next':
      newPage = cPage.value + 1
      break
    case 'moreprev':
      newPage = Math.max(1, cPage.value - (Number(props.pager) - 2))
      break
    case 'morenext':
      newPage = Math.min(pageCount.value, cPage.value + (Number(props.pager) - 2))
      break
    default:
      return
  }

  newPage = Math.max(1, Math.min(pageCount.value, newPage))
  goToPage(newPage)
}

// 跳转页码（来自输入框）
function jumpToPage() {
  const raw = inputPage.value.trim()
  if (!raw) {
    inputPage.value = String(cPage.value)
    return
  }

  const num = Number(raw.replace(/[^\d]/g, ''))
  if (isNaN(num) || num < 1) {
    inputPage.value = '1'
    goToPage(1)
  } else if (num > pageCount.value) {
    inputPage.value = String(pageCount.value)
    goToPage(pageCount.value)
  } else {
    inputPage.value = String(num)
    goToPage(num)
  }
}

// 实际跳转
function goToPage(page: number) {
  if (page === cPage.value) return
  cPage.value = page
  inputPage.value = String(page)
  emit('change', page)
}

// 监听每页数量变化
watch(cSize, () => {
  // 页码可能超出新总页数
  const newPage = Math.min(cPage.value, pageCount.value)
  if (newPage !== cPage.value) {
    goToPage(newPage)
  } else {
    emit('change', cPage.value)
  }
})
</script>

<style scoped lang="less">
.page-item {
  color: v-bind("props.color[0]");
  background-color: v-bind("props.color[1]");
  cursor: pointer;
  user-select: none;
}

.page-item--active {
  color: v-bind("props.active[0]");
  background-color: v-bind("props.active[1]");
}
</style>