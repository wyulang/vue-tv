<template>
  <span :class="props.class" class="rel" ref="trigger" @mouseenter="handleMouseEnter" @mouseleave="handleMouseLeave"
    @click="handleTriggerClick">
    <slot></slot>
  </span>

  <!-- v-slot:content -->
  <Teleport to="body">
    <transition name="fade">
      <div v-show="isShow" ref="bodys" :class="props.tipColor" :style="tipStyle.boyStyle" class="tipsha" @click.stop>
        <div :style="tipStyle.arrow" class="tparrow zi-100"></div>
        <slot name="content">
          {{ props.content }}
        </slot>
      </div>
    </transition>
  </Teleport>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watchEffect,
  watch,
} from "vue";

const props = defineProps({
  class: { type: String, default: "" },
  fcolor: { type: String, default: "#fff" },
  bcolor: { type: String, default: "#303133" },
  tipColor: { type: String, default: "" },
  placement: { type: String, default: "bottom" },
  content: { type: String, default: "提示！" },
  maxWidth: { type: String, default: "500px" },
  space: { type: [Number, String], default: 0 },
  zindex: { type: [Number, String], default: 7777 },
  click: { type: Boolean, default: false },
  // 是否需要显示tip框
  show: { type: Boolean, default: true },
});

const emit = defineEmits(["update:modelValue"]);
const mvalue = defineModel({ type: [String, Number, Object, Boolean], default: "" });

// 响应式状态
const visible = ref(false);
const trigger = ref<HTMLElement | null>(null);
const bodys = ref<HTMLElement | null>(null);
const options = ref({
  myWidth: 0,
  myHeight: 0,
  myTop: 0,
  myLeft: 0,
  triggerWidth: 0,
  triggerHeight: 0,
});

// 显示逻辑：优先响应 v-model，其次内部 visible
const isShow = computed(() => {
  if (props.show) {
    if (typeof mvalue.value === "boolean") {
      return mvalue.value;
    }
    return visible.value;
  } else {
    return false;
  }

});

// 监听 isShow 变化，更新位置
watch(isShow, (newVal) => {
  if (newVal) {
    nextTick(() => {
      updatePosition();
    });
  } else {
    // 隐藏时移除 document 监听
    document.removeEventListener("click", onCloseTooltp);
    options.value = { myWidth: 0, myHeight: 0, myTop: 0, myLeft: 0, triggerWidth: 0, triggerHeight: 0 };
  }
});

// 更新位置信息
function updatePosition() {
  if (!trigger.value || !bodys.value) return;

  const tipRect = bodys.value.getBoundingClientRect();
  const trigRect = trigger.value.getBoundingClientRect();

  options.value = {
    myWidth: tipRect.width,
    myHeight: tipRect.height,
    myTop: trigRect.top,
    myLeft: trigRect.left,
    triggerWidth: trigRect.width,
    triggerHeight: trigRect.height,
  };
}

// 智能调整 placement（基于视口边界）
const actualPlacement = computed(() => {
  if (!isShow.value || !trigger.value || !bodys.value) return props.placement;

  const { innerWidth: vw, innerHeight: vh } = window;
  const tRect = trigger.value.getBoundingClientRect();
  const tipHeight = options.value.myHeight;
  const tipWidth = options.value.myWidth;
  const space = Number(props.space);

  // 垂直空间检测
  const spaceTop = tRect.top - tipHeight - space;
  const spaceBottom = vh - tRect.bottom - tipHeight - space;

  // 水平空间检测
  const spaceLeft = tRect.left - tipWidth - space;
  const spaceRight = vw - tRect.right - tipWidth - space;

  // 优先保持用户指定方向，仅在空间严重不足时智能切换
  if (props.placement === "bottom" && spaceBottom < 0 && spaceTop > 0) return "top";
  if (props.placement === "top" && spaceTop < 0 && spaceBottom > 0) return "bottom";
  if (props.placement === "left" && spaceLeft < 0 && spaceRight > 0) return "right";
  if (props.placement === "right" && spaceRight < 0 && spaceLeft > 0) return "left";

  return props.placement;
});

// 核心：计算 Tooltip 样式（fixed 定位 + 视口边界校正）
const tipStyle = computed(() => {
  if (!isShow.value || !trigger.value || !bodys.value) {
    return { arrow: "", boyStyle: {} };
  }

  const { innerWidth: vw, innerHeight: vh } = window;
  const space = Number(props.space);
  const tRect = trigger.value.getBoundingClientRect();
  const tipWidth = options.value.myWidth;
  const tipHeight = options.value.myHeight;

  let arrow = "";
  const style: Record<string, any> = {
    position: "fixed",
    "max-width": isNaN(Number(props.maxWidth)) ? props.maxWidth : `${props.maxWidth}px`,
    "z-index": props.zindex,
    "background-color": props.bcolor,
    color: props.fcolor,
  };

  // 根据实际 placement 计算位置
  switch (actualPlacement.value) {
    case "bottom":
      let leftPos = tRect.left + tRect.width / 2 - tipWidth / 2;
      if (leftPos < 0) {
        leftPos = 0;
        arrow = `left: 15%; top: -3px; transform: translateX(-50%) rotate(45deg); background-color: ${props.bcolor};`;
      } else if (leftPos + tipWidth > vw) {
        leftPos = vw - tipWidth;
        arrow = `right: 15%; top: -3px; transform: translateX(-50%) rotate(45deg); background-color: ${props.bcolor};`;
      } else {
        arrow = `left: 50%; top: -3px; transform: translateX(-50%) rotate(45deg); background-color: ${props.bcolor};`;
      }
      style.top = `${tRect.bottom + space}px`;
      style.left = `${leftPos}px`;
      break;

    case "top":
      let topPos = tRect.top - tipHeight - space;
      let pts = tRect.left + tRect.width / 2 - tipWidth / 2;
      if (pts < 0) {
        pts = 0;
        arrow = `left: 15%; bottom: -3px; transform: translateX(-50%) rotate(45deg); background-color: ${props.bcolor};`;
      } else if (pts + tipWidth > vw) {
        pts = vw - tipWidth;
        arrow = `right: 15%; bottom: -3px; transform: translateX(-50%) rotate(45deg); background-color: ${props.bcolor};`;
      } else {
        arrow = `left: 50%; bottom: -3px; transform: translateX(-50%) rotate(45deg); background-color: ${props.bcolor};`;
      }
      style.top = `${topPos}px`;
      style.left = `${pts}px`;
      break;

    case "left":
      // 计算基础位置（垂直居中）
      let leftTopPos = tRect.top + tRect.height / 2 - tipHeight / 2;

      // 边界检测：超出顶部
      if (leftTopPos < 0) {
        leftTopPos = space; // 距离顶部留出 space 间距
        // 箭头位置调整到 Tooltip 底部附近
        const arrowOffset = Math.min(tRect.top + tRect.height / 2, tipHeight - 12);
        arrow = `top: ${arrowOffset}px; right: -3px; transform: rotate(45deg); background-color: ${props.bcolor};`;
      }
      // 边界检测：超出底部
      else if (leftTopPos + tipHeight > vh) {
        leftTopPos = vh - tipHeight - space; // 距离底部留出 space 间距
        // 箭头位置调整到 Tooltip 顶部附近
        const arrowOffset = Math.max(8, tRect.bottom - leftTopPos - tRect.height / 2);
        arrow = `top: ${arrowOffset}px; right: -3px; transform: rotate(45deg); background-color: ${props.bcolor};`;
      }
      // 正常居中
      else {
        arrow = `top: 50%; right: -3px; transform: translateY(-50%) rotate(45deg); background-color: ${props.bcolor};`;
      }

      style.right = `${vw - tRect.left + space}px`;
      style.top = `${leftTopPos}px`;
      break;

    case "right":
      // 计算基础位置（垂直居中）
      let rightTopPos = tRect.top + tRect.height / 2 - tipHeight / 2;

      // 边界检测：超出顶部
      if (rightTopPos < 0) {
        rightTopPos = space; // 距离顶部留出 space 间距
        // 箭头位置调整到 Tooltip 底部附近
        const arrowOffset = Math.min(tRect.top + tRect.height / 2, tipHeight - 12);
        arrow = `top: ${arrowOffset}px; left: -3px; transform: rotate(45deg); background-color: ${props.bcolor};`;
      }
      // 边界检测：超出底部
      else if (rightTopPos + tipHeight > vh) {
        rightTopPos = vh - tipHeight - space; // 距离底部留出 space 间距
        // 箭头位置调整到 Tooltip 顶部附近
        const arrowOffset = Math.max(8, tRect.bottom - rightTopPos - tRect.height / 2);
        arrow = `top: ${arrowOffset}px; left: -3px; transform: rotate(45deg); background-color: ${props.bcolor};`;
      }
      // 正常居中
      else {
        arrow = `top: 50%; left: -3px; transform: translateY(-50%) rotate(45deg); background-color: ${props.bcolor};`;
      }

      style.left = `${tRect.right + space}px`;
      style.top = `${rightTopPos}px`;
      break;
  }

  // 应用自定义 tipColor 时保留定位样式
  if (props.tipColor) {
    delete style["background-color"];
    delete style.color;
  }

  return {
    arrow,
    boyStyle: style,
  };
});

// ==================== 事件处理 ====================

// 鼠标进入
function handleMouseEnter() {
  if (props.click) return;
  if (!props.content && !useSlots().content) return;

  visible.value = true;
}

// 鼠标离开
function handleMouseLeave() {
  if (props.click || mvalue.value) return;
  visible.value = false;
  emit("update:modelValue", false);
}

// 点击触发器
function handleTriggerClick() {
  if (!props.click) return;

  // click 模式：切换显示状态
  if (typeof mvalue.value === "boolean") {
    // 受控模式
    emit("update:modelValue", !mvalue.value);
  } else {
    // 非受控模式
    visible.value = !visible.value;
  }

  // 显示时添加 document 监听
  if (isShow.value) {
    document.addEventListener("click", onCloseTooltp);
  }
}

// 点击外部区域隐藏
function onCloseTooltp(e: MouseEvent) {
  if (!trigger.value) return;

  // 点击的是 trigger 或其子元素，不隐藏
  if (trigger.value.contains(e.target as Node)) {
    return;
  }

  // 点击的是 tooltip 内容，不隐藏
  if (bodys.value && bodys.value.contains(e.target as Node)) {
    return;
  }

  // 隐藏
  if (typeof mvalue.value === "boolean") {
    emit("update:modelValue", false);
  } else {
    visible.value = false;
  }

  document.removeEventListener("click", onCloseTooltp);
}

// ==================== 清理 ====================

onBeforeUnmount(() => {
  document.removeEventListener("click", onCloseTooltp);
});

// ==================== 工具函数 ====================

// 阴影颜色计算
const shadow = computed(() => (props.bcolor.includes("fff") ? "#ddd" : props.bcolor));

// 获取插槽
function useSlots() {
  return {
    content: !!bodys.value?.querySelector('[slot="content"]')
  };
}
</script>

<style lang="less">
.tipsha {
  box-shadow:  0 2px 12px 0 v-bind("shadow");
  position: fixed; // Teleport 后必须用 fixed
  padding: 7px 10px;
  border-radius: 4px;
  z-index: 3000;
  max-width: v-bind("props.maxWidth");
  width: max-content;
  // 添加过渡效果
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.tparrow {
  width: 8px;
  height: 8px;
  position: absolute;
}

// 淡入淡出动画
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>