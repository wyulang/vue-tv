<template>
  <transition class="DIALOGFAG" name="dialog">
    <section v-if="modelValue" :id="currIndex" :style="{ 'z-index': currIndex }" class="fixed at0 al0 ab0 ar0">
      <section ref="digModel" v-if="isModel" @click="closeWin(true)" :style="{ 'z-index': currIndex }" :class="bcOpacity"
        class="zi-100 dialog__overlay flex w-all h-all"></section>
      <section ref="digmain" :class="{ [opacity]: opacity, 'bc-fff': !opacity }"
        class="zi-120  dialog__content sha-card flex-line fd-c abs wi-250 ra-3 m-auto">
        <svg v-if="!isHeader" class="abs w-30 h-30 at-27 ar-27 hand" @click.stop="closeWin" viewBox="0 0 1024 1024"
          version="1.1" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M589.531429 512l129.243428-129.170286a54.857143 54.857143 0 1 0-77.531428-77.531428L511.926857 434.322286 382.829714 305.225143a54.857143 54.857143 0 1 0-77.531428 77.531428l129.097143 129.243429-129.170286 129.170286a54.857143 54.857143 0 1 0 77.531428 77.531428l129.243429-129.097143 129.170286 129.170286a54.857143 54.857143 0 1 0 77.531428-77.531428L589.677714 511.926857zM512 1024A512 512 0 1 1 512 0a512 512 0 0 1 0 1024z"
            fill="#fff"></path>
        </svg>
        <!-- 头部 -->
        <div ref="hearder" v-if="isHeader" :class="{ 'bc-f2': !opacity }"
          style="cursor: move;border-top-left-radius: 3px;border-top-right-radius: 3px;"
          class="noselect ai-c pl10 jc-b flex w-all h-45">
          <span :class="{ 'fc-fff': opacity }" class="fs-15" v-html="title"></span>
          <span @click.stop="closeWin" :class="{ 'fc-fff': opacity, 'fc-888': !opacity }"
            class="hand fc-888 fs-18 pp10">✖</span>
        </div>
        <!-- 内容 -->
        <div class="flex-1 w-all">
          <slot></slot>
        </div>
        <!-- 底部 -->
        <slot name="footer"></slot>
      </section>
    </section>
  </transition>
</template>

<script setup lang='ts'>
import { nextTick, onBeforeUnmount, ref, watch } from "vue";

const props = defineProps({
  // 内容区以外是否可以点击关闭
  fullClose: { default: true, type: Boolean },
  // 是否显示标题头
  isHeader: { default: true, type: Boolean },
  //显示遮罩层？
  isModel: { default: true, type: Boolean },
  // 宽度
  width: { default: "", type: [String, Number] },
  //弹出时出现在上下的中间位置 如 高/4 
  top: { default: 4, type: [String, Number] },
  // 宽度
  maxHeight: { default: "", type: [String, Number] },
  minWidth: { default: "", type: [String, Number] },
  // 透明度 传样式 如：ba-6
  opacity: { default: "", type: String },
  // 透明度 传样式 如：ba-6
  bcOpacity: { default: "ba-4", type: String },
  // 高度
  zindex: { default: 9000, type: [String, Number] },
  // 标题可以是html 如<span class='red'>标题</span>
  title: { default: '标题', type: String },
  modelValue: { default: '' }
})

const emit = defineEmits(["update:modelValue", "change"]);

const isMove = ref(false);
const currIndex = ref(0); // 初始为 0，打开时动态计算

const digmain = ref<HTMLElement | null>(null);
const hearder = ref<HTMLElement | null>(null);
const digModel = ref<HTMLElement | null>(null);

// ✅ 动态计算新 zIndex：基于当前页面所有 .DIALOGFAG 的最大值 +1
function getNewZIndex(): number {
  const dialogs = document.querySelectorAll('.DIALOGFAG');
  let maxZ = 9000; // 默认基础值
  dialogs.forEach(el => {
    const zIndex = parseInt(window.getComputedStyle(el).zIndex, 10);
    if (!isNaN(zIndex) && zIndex > maxZ) {
      maxZ = zIndex;
    }
  });
  return maxZ + 1;
}

// 关闭弹窗
function closeWin(flg?: boolean) {
  if (flg && !props.fullClose) return;
  emit('update:modelValue', false);
  emit('change', false);
}

// 解析尺寸（支持 '300', 300, '50%'）
function parseSize(val: string | number): number {
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    if (val.includes('%')) {
      const percent = parseFloat(val) || 0;
      return (document.documentElement.clientWidth * percent) / 100;
    }
    return parseFloat(val) || 0;
  }
  return 0;
}

// 初始化位置和尺寸
function initDialogPosition() {
  if (!digmain.value) return;

  // --- 宽度处理 ---
  if (props.width) {
    const parsed = parseSize(props.width);
    if (parsed > 0) {
      digmain.value.style.width = Math.max(250, parsed) + 'px';
    } else if (typeof props.width === 'string' && props.width.includes('%')) {
      digmain.value.style.width = props.width;
    }
  } else {
    // ✅ 未传 width：不清除 width，让内容自适应（或保留 CSS 默认 wi-250）
    // 如果你希望完全由内容决定，可显式设为 auto
    // digmain.value.style.width = 'auto';
  }

  // --- minWidth / maxHeight ---
  if (props.minWidth) {
    if (typeof props.minWidth === 'string' && props.minWidth.includes('%')) {
      digmain.value.style.minWidth = props.minWidth;
    } else {
      const minW = parseSize(props.minWidth);
      if (minW > 0) digmain.value.style.minWidth = minW + 'px';
    }
  }

  if (props.maxHeight) {
    if (typeof props.maxHeight === 'string') {
      digmain.value.style.maxHeight = props.maxHeight;
    } else {
      const maxH = parseSize(props.maxHeight);
      if (maxH > 0) digmain.value.style.maxHeight = maxH + 'px';
    }
  }

  // --- 居中定位（必须在宽度设置后 or 内容渲染后）---
  // 强制 reflow 以获取真实尺寸
  const { offsetWidth, offsetHeight } = digmain.value;
  const width = offsetWidth || 250; // fallback
  const height = offsetHeight || 200;

  const left = (document.documentElement.clientWidth - width) / 2;
  const top = (document.documentElement.clientHeight - height) / (parseInt(props.top) || 4);

  digmain.value.style.left = Math.max(0, left) + 'px';
  digmain.value.style.top = Math.max(0, top) + 'px';
}

// 拖拽逻辑
let dragInfo: { x: number; y: number } | null = null;

function startDrag(e: MouseEvent) {
  if (!props.isHeader || !digmain.value || e.button !== 0) return;
  isMove.value = true;
  dragInfo = {
    x: e.pageX - digmain.value.offsetLeft,
    y: e.pageY - digmain.value.offsetTop
  };
  document.addEventListener('mousemove', onDrag);
  document.addEventListener('mouseup', stopDrag);
}

function onDrag(e: MouseEvent) {
  if (!isMove.value || !dragInfo || !digmain.value) return;
  const maxX = window.innerWidth;
  const maxY = window.innerHeight;
  let left = e.pageX - dragInfo.x;
  let top = e.pageY - dragInfo.y;
  if (left < 0) left = 0;
  if (left > maxX) left = maxX;
  if (top < 0) top = 0;
  if (top > maxY) top = maxY;
  digmain.value.style.left = left + 'px';
  digmain.value.style.top = top + 'px';
}

function stopDrag() {
  isMove.value = false;
  dragInfo = null;
  document.removeEventListener('mousemove', onDrag);
  document.removeEventListener('mouseup', stopDrag);
}

// 控制 body 滚动
function toggleBodyScroll(lock: boolean) {
  if (lock) {
    document.body.classList.add('hideScrol');
  } else {
    document.body.classList.remove('hideScrol');
  }
}

// 监听弹窗开关
// === 新增：等待元素尺寸稳定 ===
function waitForElementReady(el: HTMLElement): Promise<void> {
  return new Promise((resolve) => {
    if (!window.ResizeObserver) {
      // 降级：直接 resolve（老浏览器）
      resolve();
      return;
    }

    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        observer.disconnect();
        resolve();
      }, 50);
    });

    let timer: number;
    const fallback = setTimeout(() => {
      observer.disconnect();
      resolve();
    }, 300);

    observer.observe(el);
  });
}

// === 修改 watch 逻辑 ===
watch(() => props.modelValue, async (newVal) => {
  if (newVal) {
    currIndex.value = getNewZIndex();
    toggleBodyScroll(true);

    await nextTick(); // 等待当前组件 DOM 更新

    if (digmain.value) {
      await waitForElementReady(digmain.value); // 等待内容撑开稳定
      initDialogPosition();
    }

    if (props.isHeader && hearder.value) {
      hearder.value.addEventListener('mousedown', startDrag);
    }
  } else {
    toggleBodyScroll(false);
    if (hearder.value) {
      hearder.value.removeEventListener('mousedown', startDrag);
    }
    if (isMove.value) stopDrag();
  }
}, { immediate: true });
// 组件销毁前清理
onBeforeUnmount(() => {
  if (hearder.value) {
    hearder.value.removeEventListener('mousedown', startDrag);
  }
  if (isMove.value) stopDrag();
  toggleBodyScroll(false);
});
</script>

<style lang='less'>
.hideScrol {
  height: 100vh;
  overflow: hidden;
}

.dialog-enter-active {}

.dialog-leave-active {
  transition: all 0.2s;
}

.dialog-enter-active .dialog__content {}

.dialog-leave-active .dialog__content {
  top: 0;
  left: 0;
  transition: all 0.2s;
}

.dialog-enter .dialog__content,
.dialog-leave-to .dialog__content {
  transform: scale3d(0.1, 0.1, 0.1);
}

.dialog-enter,
.dialog-leave-to {
  opacity: 0;
}
</style>