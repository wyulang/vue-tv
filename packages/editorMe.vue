<template>
  <div ref="editorYuyue" :class="{ 'fixed al0 ab0 at0 bc-fff zi-9999 al0': info.fullScreen, 'rel': !info.fullScreen }"
    class="w-all flex ra-5 sha-card editor-body fd-c h-all">
    <section @click="info.isButtonClick = true;" style="user-select: none; -webkit-user-select: none;"
      class="w-all pl5 pb5">
      <div class="w-all h-all flex fw ai-c pb5 ra-5">
        <!-- 正文 -->
        <div @click.stop="onTabSet('正文')" class="item-list pr1">
          <span class="ft-filte nowrap">正文</span>
          <svg class="w-15 h-15" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" d="M0 0h24v24H0z"></path>
            <path d="M12 14L8 10H16L12 14Z"></path>
          </svg>
          <div v-if="info.currtab == '正文' && info.show" class="abs w-120 al0 at22 pt6">
            <div @click="onSetHtitle" class="w-all bc-fff flex fd-c sha-card ra-5">
              <h1 class="flex ai-c hover-item pl10 pr10">H1 标题</h1>
              <h2 class="flex ai-c hover-item pl10 pr10">H2 标题</h2>
              <h3 class="flex ai-c hover-item pl10 pr10">H3 标题</h3>
              <h4 class="flex ai-c hover-item pl10 pr10">H4 标题</h4>
              <h5 class="flex ai-c hover-item pl10 pr10">H5 标题</h5>
              <h6 class="flex ai-c hover-item pl10 pr10">H6 标题</h6>
            </div>
          </div>
        </div>

        <!-- 字体 -->
        <div @click.stop="onTabSet('字体')" class="item-list pr1 ml5">
          <span class="ft-filte nowrap">字体</span>
          <svg class="w-15 h-15" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" d="M0 0h24v24H0z"></path>
            <path d="M12 14L8 10H16L12 14Z"></path>
          </svg>
          <div v-if="info.currtab == '字体' && info.show" class="abs w-100 al0 at22 pt6">
            <div @click="onFontFamily" class="w-all custom-scrollbar h-200 bc-fff flex fd-c sha-card ra-5">
              <div data="" class="flex ai-c hover-item pl10 pr10">默认字体</div>
              <div data="SimSun" class="flex ai-c hover-item pl10 pr10">宋体</div>
              <div data="FangSong" class="flex ai-c hover-item pl10 pr10">仿宋</div>
              <div data="SimHei" class="flex ai-c hover-item pl10 pr10">黑体</div>
              <div data="Microsoft YaHei" class="flex ai-c hover-item pl10 pr10">微软雅黑</div>
              <div data="STHeiti Light" class="flex ai-c hover-item pl10 pr10">华文细黑</div>
              <div data="LiSu" class="flex ai-c hover-item pl10 pr10">隶书</div>
              <div data="YouYuan" class="flex ai-c hover-item pl10 pr10">幼圆</div>
              <div data="FZShuTi" class="flex ai-c hover-item pl10 pr10">方正舒体</div>
              <div data="FZYaoti" class="flex ai-c hover-item pl10 pr10">方正姚体</div>
              <div data="MingLiU" class="flex ai-c hover-item pl10 pr10">细明体</div>
              <div data="DFKai-SB" class="flex ai-c hover-item pl10 pr10">标楷体</div>
              <div data="Arial" class="flex ai-c hover-item pl10 pr10">Arial(数字)</div>
            </div>
          </div>
        </div>

        <!-- 字号 -->
        <div @click.stop="onTabSet('字号')" class="item-list pr1 ml5">
          <span class="ft-filte nowrap">字号</span>
          <svg class="w-15 h-15" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" d="M0 0h24v24H0z"></path>
            <path d="M12 14L8 10H16L12 14Z"></path>
          </svg>
          <div v-show="info.currtab == '字号' && info.show" class="abs flex-line al0 at22 pt6">
            <div @click="onSetFontSize" class="bc-fff w-50 h-200 custom-scrollbar fd-c flex sha-card ra-5">
              <div :data="item" class="w-all h-30 hover-item flex fs-12 ai-c jc-c" v-for="item in 91" :key="item">
                {{ item + 8 }}</div>
            </div>
          </div>
        </div>

        <!-- 颜色 -->
        <div @click.stop="onTabSet('颜色')" class="item-list pr1 ml5">
          <span class="ft-filte nowrap">颜色</span>
          <svg class="w-15 h-15" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" d="M0 0h24v24H0z"></path>
            <path d="M12 14L8 10H16L12 14Z"></path>
          </svg>
          <div v-show="info.currtab == '颜色' && info.show" class="abs flex-line al0 at22 pt6">
            <div @click.stop class="sha-6 bc-fff pp10 flex fd-c ra-5">
              <div @click.stop class="flex bb-d fs-15 mb10 pt5 pb15 ai-c">
                <div @click.stop="info.colorType = 'fc'" class="flex rel ai-c">
                  <span v-if="info.colorType == 'fc'" class="w-25 h-2 ra-2 bc-primary abs ab-5 absl"></span>
                  <span :class="{ 'fc-aa fb': info.colorType == 'fc' }">字体颜色</span>
                </div>
                <div @click.stop="info.colorType = 'bc'" class="flex rel ml10 ai-c">
                  <span v-if="info.colorType == 'bc'" class="w-25 h-2 ra-2 bc-primary abs ab-5 absl"></span>
                  <span :class="{ 'fc-aa fb': info.colorType == 'bc' }">字体背景颜色</span>
                </div>
              </div>
              <!-- 使用 ref 替代 id，防止多实例冲突 -->
              <canvas ref="colorCanvas" width="255" height="200"></canvas>
            </div>
          </div>
        </div>

        <!-- 对齐 -->
        <div @click.stop="onTabSet('对齐')" class="item-list pr1 ml5">
          <span class="ft-filte nowrap">对齐</span>
          <svg class="w-15 h-15" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" d="M0 0h24v24H0z"></path>
            <path d="M12 14L8 10H16L12 14Z"></path>
          </svg>
          <div v-if="info.currtab == '对齐' && info.show" class="abs w-70 al0 at22 pt6">
            <div @click="onTextAlign" class="w-all bc-fff flex fd-c sha-card ra-5">
              <div data-value="left" class="flex ai-c hover-item pl10 pr10">左对齐</div>
              <div data-value="right" class="flex ai-c hover-item pl10 pr10">右对齐</div>
              <div data-value="center" class="flex ai-c hover-item pl10 pr10">居中对齐</div>
              <div data-value="justify" class="flex ai-c hover-item pl10 pr10">两端对齐</div>
            </div>
          </div>
        </div>

        <!-- 行高 -->
        <div @click.stop="onTabSet('行高')" class="item-list pr1 ml5">
          <span class="ft-filte nowrap">行高</span>
          <svg class="w-15 h-15" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" d="M0 0h24v24H0z"></path>
            <path d="M12 14L8 10H16L12 14Z"></path>
          </svg>
          <div v-show="info.currtab == '行高' && info.show" class="abs flex-line al0 at22 pt6">
            <div @click="onLineHeight" class="bc-fff w-50 h-200 custom-scrollbar fd-c flex sha-card ra-5">
              <div :data-value="item" class="w-all h-30 hover-item flex fs-12 ai-c jc-c" v-for="item in 91" :key="item">
                {{ item + 8 }}</div>
            </div>
          </div>
        </div>

        <!-- 列表 -->
        <div @click.stop="onTabSet('列表')" class="item-list pr1 ml5">
          <span class="ft-filte nowrap">列表</span>
          <svg class="w-15 h-15" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" d="M0 0h24v24H0z"></path>
            <path d="M12 14L8 10H16L12 14Z"></path>
          </svg>
          <div v-if="info.currtab == '列表' && info.show" class="abs w-70 al0 at22 pt6">
            <div @click="onSetList" class="w-all bc-fff flex fd-c sha-card ra-5">
              <div data-value="ul" class="flex ai-c hover-item pl10 pr10">无序列表</div>
              <div data-value="ol" class="flex ai-c hover-item pl10 pr10">有序列表</div>
            </div>
          </div>
        </div>

        <!-- 上传 -->
        <div @click.stop="onTabSet('上传')" class="item-list pr1 ml5">
          <span class="ft-filte nowrap">上传</span>
          <svg class="w-15 h-15" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" d="M0 0h24v24H0z"></path>
            <path d="M12 14L8 10H16L12 14Z"></path>
          </svg>
          <div v-if="info.currtab == '上传' && info.show" class="abs w-70 al0 at22 pt6">
            <div @click="onOpenFile" class="w-all bc-fff flex fd-c sha-card ra-5">
              <div data-value="image-url" class="flex ai-c hover-item pl10 pr10">网络图片</div>
              <div data-value="image-up" class="flex ai-c hover-item pl10 pr10 rel">
                <input @change="changeImage" accept="image/gif,image/jpeg,image/jpg,image/png,image/svg"
                  class="abs zi-120 hand op-0 w-all hand at0 ab0 ar0 ab0" type="file">
                <span class="zi-100 w-all h-all">上传图片</span>
              </div>
              <div data-value="video-url" class="flex ai-c hover-item pl10 pr10">网络视频</div>
              <div data-value="video-up" class="flex ai-c hover-item pl10 pr10 rel">
                <input @change="changeVideo" accept="video/*" class="abs zi-120 hand op-0 w-all hand at0 ab0 ar0 ab0"
                  type="file">
                <span class="zi-100 w-all h-all">上传视频</span>
              </div>
              <div data-value="file-url" class="flex ai-c hover-item pl10 pr10">网络文件</div>
              <div data-value="file-up" class="flex ai-c hover-item pl10 pr10 rel">
                <input @change="changeFile" accept="*" class="abs zi-120 hand op-0 w-all hand at0 ab0 ar0 ab0"
                  type="file">
                <span class="zi-100 w-all h-all">文件上传</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 引用 -->
        <div @click.stop="onYinYong" class="pr7 h-23 item-list ml5">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-13 h-13" viewBox="0 0 24 24">
            <path fill="currentColor" fill-rule="evenodd"
              d="M9.213 12.75c-.084.774-.308 1.392-.698 1.94c-.523.731-1.4 1.414-2.85 2.14a.75.75 0 1 0 .67 1.34c1.55-.774 2.673-1.591 3.4-2.61c.741-1.036 1.015-2.203 1.015-3.56V7.5A1.75 1.75 0 0 0 9 5.75H5A1.75 1.75 0 0 0 3.25 7.5V11c0 .966.784 1.75 1.75 1.75zm10 0c-.084.774-.308 1.392-.698 1.94c-.523.731-1.4 1.414-2.85 2.14a.75.75 0 1 0 .67 1.34c1.55-.774 2.673-1.591 3.4-2.61c.741-1.036 1.015-2.203 1.015-3.56V7.5A1.75 1.75 0 0 0 19 5.75h-4a1.75 1.75 0 0 0-1.75 1.75V11c0 .966.784 1.75 1.75 1.75z"
              clip-rule="evenodd" />
          </svg>
        </div>

        <!-- 表格 -->
        <div @click.stop="onTabSet('表格')" class="pr7 h-23 item-list ml5">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-17 h-17" viewBox="0 0 24 24">
            <g fill="none">
              <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M3 8V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2M3 8v6m0-6h6m12 0v6m0-6H9m12 6v4a2 2 0 0 1-2 2H9m12-6H9m-6 0v4a2 2 0 0 0 2 2h4m-6-6h6m0-6v6m0 0v6m6-12v12" />
              <path fill="currentColor" d="M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2H3z" />
            </g>
          </svg>
          <svg class="w-15 h-15" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" d="M0 0h24v24H0z"></path>
            <path d="M12 14L8 10H16L12 14Z"></path>
          </svg>
          <div v-if="info.currtab == '表格' && info.show" class="abs w-100 absl at22 pt6">
            <div @mouseleave="info.table.x = 0; info.table.y = 0;" @click="onCreateTable" style="width:222px"
              class="w-all bc-fff flex fw sha-card pp5 ra-5">
              <div class="pt5 pb5 w-all pr3 pl3 flex ai-c jc-b">
                <span>插入表格</span>
                <span>{{ info.table.x }} 行 {{ info.table.y }} 列</span>
              </div>
              <div v-for="item in 100" @mouseover="onTableHover" :key="item"
                :class="{ 'bc-f5': (info.table.x >= (Math.floor((item - 1) / 10) + 1) && info.table.y >= (((item - 1) % 10) + 1)) }"
                :data-x="Math.floor((item - 1) / 10) + 1" :data-y="((item - 1) % 10) + 1" class="w-20 h-20 ml1 mt1 b-d">
              </div>
            </div>
          </div>
        </div>

        <!-- 全屏 -->
        <div @click.stop="info.fullScreen = !info.fullScreen" class="pr7 h-23 item-list ml5">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-15 h-15" viewBox="0 0 24 24">
            <g fill="none" fill-rule="evenodd">
              <path
                d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z" />
              <path fill="currentColor"
                d="M18.5 5.5H16a1.5 1.5 0 0 1 0-3h3A2.5 2.5 0 0 1 21.5 5v3a1.5 1.5 0 0 1-3 0zM8 5.5H5.5V8a1.5 1.5 0 1 1-3 0V5A2.5 2.5 0 0 1 5 2.5h3a1.5 1.5 0 1 1 0 3m0 13H5.5V16a1.5 1.5 0 0 0-3 0v3A2.5 2.5 0 0 0 5 21.5h3a1.5 1.5 0 0 0 0-3m8 0h2.5V16a1.5 1.5 0 0 1 3 0v3a2.5 2.5 0 0 1-2.5 2.5h-3a1.5 1.5 0 0 1 0-3" />
            </g>
          </svg>
        </div>
      </div>
    </section>

    <!-- 编辑区域：移除 v-html，防止 Vue 重新渲染导致光标丢失 -->
    <div @keydown="onKeydown" @mouseup="onsMouseup" @input="changeText" @click="onEditerClick" @blur="onBlur"
      @focus="onFocus" @mousedown="onMousedown" ref="editor" autocorrect="off" autocomplete="off" spellcheck="false"
      class="outline fs-15 custom-scrollbar pl10 pb10 pr10 w-all flex-1 selected-range" contenteditable="true">
    </div>

    <!-- 网络文件上传弹窗 -->
    <div v-if="info.isFile && info.fileType.includes('-url')" class="abs at60 al20 flex-line ra-5 sha-card pp15 bc-fff">
      <div class="flex ai-e fd-c">
        <span v-if="info.fileMsg" class="fs-12 mb3" style="color:red">{{ info.fileMsg }}</span>
        <input :placeholder="info.placeholder" @input="info.fileMsg = ''" v-model="info.fileUrl"
          class="w-350 ra-4 pl10 pr10 fs-14 h-35 b-d" type="text">
        <input v-if="info.fileType == 'file-url'" v-model="info.fileName" placeholder="请输入网络文件名称"
          class="w-350 mt10 ra-4 pl10 pr10 fs-14 h-35 b-d" type="text">
        <div class="flex ai-c jc-e">
          <div @click="info.isFile = false; info.fileMsg = ''"
            class="b-e flex ai-c jc-c h-32 fs-14 hand pl10 ra-4 w-60 mt10 pr10">取消</div>
          <div @click="onInsertFile" class="ba-4 flex ai-c jc-c h-32 fs-14 ml10 hand pl10 ra-4 w-60 fc-fff mt10 pr10">确定
          </div>
        </div>
      </div>
    </div>

    <!-- 悬浮提示框 -->
    <!-- 悬浮提示框 -->
    <div ref="editorTip" v-show="info.textTip.show" class="flex-line bc-fff ai-c jc-c pp5 ra-5 sha-card abs">
      <!-- 加粗 -->
      <div @mousedown.prevent @click="onExecCommand('bold')"
        class="flex-line iconf-hover hand pp4 flex ai-c jc-c ra-4 w-23 h-23">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-all" viewBox="0 0 24 24">
          <g fill="none">
            <path
              d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z" />
            <path fill="currentColor"
              d="M13 3a5 5 0 0 1 3.436 8.633a5 5 0 0 1-2.219 9.363L14 21H6.1a1.1 1.1 0 0 1-1.094-.98L5 19.9V4.1a1.1 1.1 0 0 1 .98-1.094L6.1 3zm1 10H7v6h7a3 3 0 1 0 0-6m-1-8H7v6h6a3 3 0 1 0 0-6" />
          </g>
        </svg>
      </div>
      <!-- 斜体 -->
      <div @mousedown.prevent @click="onExecCommand('italic')"
        class="flex-line iconf-hover hand pp4 flex ai-c jc-c ra-4 ml5 w-23 h-23">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-all" viewBox="0 0 24 24">
          <path fill="currentColor" d="M15 20H7v-2h2.927l2.116-12H9V4h8v2h-2.927l-2.116 12H15z" />
        </svg>
      </div>
      <!-- 下划线 -->
      <div @mousedown.prevent @click="onExecCommand('underline')"
        class="flex-line iconf-hover hand pp4 flex ai-c jc-c ra-4 ml5 w-23 h-23">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-all" viewBox="0 0 24 24">
          <path fill="currentColor"
            d="M5 19h14v2H5zM6 3v8c0 3.31 2.69 6 6 6s6-2.69 6-6V3h-2.5v8c0 1.93-1.57 3.5-3.5 3.5S8.5 12.93 8.5 11V3z" />
        </svg>
      </div>
      <!-- 删除线 -->
      <div @mousedown.prevent @click="onExecCommand('strikeThrough')"
        class="flex-line iconf-hover hand pp4 flex ai-c jc-c ra-4 ml5 w-23 h-23">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-all" viewBox="0 0 16 16">
          <path fill="currentColor" fill-rule="evenodd"
            d="M7.886 1a3.136 3.136 0 0 0-2.41 5.144L6.4 7.25H2.75a.75.75 0 0 0 0 1.5h4.899l1.722 2.066A1.636 1.636 0 0 1 8.114 13.5H8a1.75 1.75 0 0 1-1.75-1.75a.75.75 0 0 0-1.5 0A3.25 3.25 0 0 0 8 15h.114a3.136 3.136 0 0 0 2.41-5.144L9.6 8.75h3.649a.75.75 0 0 0 0-1.5H8.351L6.63 5.184A1.636 1.636 0 0 1 7.886 2.5H8c.966 0 1.75.784 1.75 1.75a.75.75 0 0 0 1.5 0A3.25 3.25 0 0 0 8 1z"
            clip-rule="evenodd" />
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup lang='ts'>
import { onMounted, reactive, ref, nextTick, watch, onBeforeUnmount } from 'vue';

const editor = ref<HTMLElement | null>(null);
const editorYuyue = ref<HTMLElement | null>(null);
const editorTip = ref<HTMLElement | null>(null);
const colorCanvas = ref<HTMLCanvasElement | null>(null);
const selectedRange = ref<Range | null>(null);

const ps = defineProps({
  exclude: { type: Array, default: () => [] },
  upFile: { type: Function }
});

const mvalue = defineModel({ type: [String, Number, Object], default: "" });

const info = reactive({
  valueChange: true,
  currtab: '',
  show: false,
  colorType: 'fc',
  fullScreen: false,
  fileType: '',
  fileName: '',
  fileUrl: '',
  isFile: false,
  imgModify: false,
  placeholder: '',
  isButtonClick: false,
  fileMsg: '',
  table: { x: 0, y: 0, isResizing: false, oldX: 0, oldY: 0, cellWidth: 0, cellHeight: 0, width: 0, height: 0, cell: null as HTMLElement | null },
  textTip: { show: false, left: 0, top: 0 }
});

// ================= 核心修复：防止 Vue 响应式导致光标丢失 =================
let isInternalChange = false;

watch(() => mvalue.value, (newVal) => {
  if (isInternalChange) return;
  if (editor.value && editor.value.innerHTML !== newVal) {
    editor.value.innerHTML = (newVal as string) || '';
    nextTick(() => {
      editor.value?.querySelectorAll('table').forEach(table => onDragTable(table as HTMLTableElement));
      editor.value?.querySelectorAll('img, video').forEach(el => onImageClick(el as HTMLImageElement));
    });
  }
});

// ================= 新增：使用 execCommand 处理行内样式（完美解决点击无效和覆盖问题） =================
function onExecCommand(command: string, value?: string) {
  const selection = window.getSelection();
  // 如果当前没有有效选区，尝试恢复之前保存的选区（防止点击悬浮窗导致选区丢失）
  if (selectedRange.value && (!selection || selection.rangeCount === 0 || selection.getRangeAt(0).collapsed)) {
    selection?.removeAllRanges();
    selection?.addRange(selectedRange.value);
  }

  // 使用浏览器原生命令，自动处理样式覆盖和节点合并，不会产生冗余嵌套
  document.execCommand(command, false, value);

  // 手动触发 input 事件，确保 v-model (mvalue) 能够同步更新
  editor.value?.dispatchEvent(new Event('input', { bubbles: true }));
  editor.value?.focus();
}

function changeText(e: Event) {
  isInternalChange = true;
  const target = e.target as HTMLElement;
  mvalue.value = target.innerHTML;
  nextTick(() => { isInternalChange = false; });
}

// ================= 全局事件清理 =================
let currentMouseMoveHandler: ((e: MouseEvent) => void) | null = null;
let currentMouseUpHandler: (() => void) | null = null;

function cleanupGlobalListeners() {
  if (currentMouseMoveHandler) document.removeEventListener('mousemove', currentMouseMoveHandler);
  if (currentMouseUpHandler) document.removeEventListener('mouseup', currentMouseUpHandler);
  currentMouseMoveHandler = null;
  currentMouseUpHandler = null;
}

onBeforeUnmount(() => {
  cleanupGlobalListeners();
});

// ================= 新增：媒体元素（图片/视频）选中状态管理 =================
let isMediaSelected = false;

function clearMediaSelection() {
  editor.value?.querySelectorAll('.imageSelect').forEach(el => {
    el.classList.remove('imageSelect');
  });
  isMediaSelected = false;
}

// ================= 选区管理 =================
function getSavedRange(): Range | null {
  if (!selectedRange.value) {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      selectedRange.value = selection.getRangeAt(0);
    }
  }
  return selectedRange.value;
}

function onBlur() {
  info.valueChange = true;
  const selection = window.getSelection();
  if (selection && selection.rangeCount > 0) {
    selectedRange.value = selection.getRangeAt(0);
  }
  // 失去焦点时，如果不是因为点击图片导致的 blur，则清除虚线框
  if (!isMediaSelected) {
    clearMediaSelection();
  }
}

function onFocus() {
  info.valueChange = false;
  if (selectedRange.value && info.isButtonClick) {
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(selectedRange.value);
    info.isButtonClick = false;
  }
}

function onEditerClick(e: MouseEvent) {
  const selection = window.getSelection();
  if (selection && selection.rangeCount) {
    selectedRange.value = selection.getRangeAt(0);
  }
  info.show = false;
  info.currtab = "";

  // 新增：如果点击的不是图片/视频，清除它们的选中状态（虚线框消失）
  const target = e.target as HTMLElement;
  if (target.tagName !== 'IMG' && target.tagName !== 'VIDEO') {
    clearMediaSelection();
  }
}

function onMousedown() {
  info.show = false;
  info.currtab = "";
}

function onsMouseup(e: MouseEvent) {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return;
  const range = selection.getRangeAt(0);

  if (range.toString().replace(/\s/g, '')) {
    info.textTip.show = true;
    nextTick(() => {
      const editorRect = editorYuyue.value?.getBoundingClientRect();
      if (editorRect && editorTip.value) {
        editorTip.value.style.left = (e.clientX - editorRect.left - editorTip.value.offsetWidth / 2) + 'px';
        editorTip.value.style.top = (e.clientY - editorRect.top + editorTip.value.offsetHeight / 2) + 'px';
      }
    });
  } else {
    info.textTip.show = false;
  }
}

// ================= 优化：setSelectRange（防止字号/字体等样式嵌套导致失效） =================
function setSelectRange(value: Record<string, string>, type = 'style', dom = 'span') {
  const selection = window.getSelection();
  if (!selection || !selection.rangeCount) return;
  const range = selection.getRangeAt(0);
  const selectedText = range.toString();
  if (!selectedText) return;

  // 核心优化：检查选区是否完全在一个同类型的 span 内
  // 如果是，直接修改该 span 的样式，避免嵌套导致内层旧样式优先级高于外层新样式
  let container = range.commonAncestorContainer;
  if (container.nodeType === Node.TEXT_NODE) {
    container = container.parentNode!;
  }

  if (container instanceof HTMLElement && container.tagName === dom.toUpperCase() && container.textContent === selectedText) {
    if (type === 'style') {
      Object.assign(container.style, value);
    }
    // 重新选中文本
    const newRange = document.createRange();
    newRange.selectNodeContents(container);
    selection.removeAllRanges();
    selection.addRange(newRange);
    editor.value?.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }

  // 如果不是，则进行包裹
  const span = document.createElement(dom);
  if (type === 'style') {
    Object.assign(span.style, value);
  }

  try {
    range.surroundContents(span);
  } catch (e) {
    const fragment = range.extractContents();
    span.appendChild(fragment);
    range.insertNode(span);
  }

  selection.removeAllRanges();
  const newRange = document.createRange();
  newRange.selectNodeContents(span);
  selection.addRange(newRange);
  editor.value?.dispatchEvent(new Event('input', { bubbles: true }));
}

function onSetHtitle(e: MouseEvent) {
  const target = e.target as HTMLElement;
  if (target.tagName) setSelectRange({}, "", target.tagName);
}

// 废弃原来的 onSetTextStyle，改用 onExecCommand
// 如果你其他地方还调用了 onSetTextStyle，可以保留它并内部调用 onExecCommand
function onSetTextStyle(style: string, value: string) {
  const commandMap: Record<string, string> = {
    'font-weight': 'bold',
    'font-style': 'italic',
    'text-decoration': value === 'underline' ? 'underline' : 'strikeThrough'
  };
  const cmd = commandMap[style];
  if (cmd) {
    onExecCommand(cmd);
  }
}

function onSetFontSize(e: MouseEvent) {
  const target = e.target as HTMLElement;
  const size = target.getAttribute('data');
  if (size) setSelectRange({ 'font-size': (Number(size) + 8) + 'px' }, "style", 'span');
}

function onFontFamily(e: MouseEvent) {
  const target = e.target as HTMLElement;
  const family = target.getAttribute('data');
  if (family) {
    setSelectRange({ 'font-family': family }, "style", 'span');
  } else {
    const selection = window.getSelection();
    if (!selection || !selectedRange.value) return;
    const text = selectedRange.value.toString();
    const textNode = document.createTextNode(text);
    selectedRange.value.deleteContents();
    selectedRange.value.insertNode(textNode);
    const newRange = document.createRange();
    newRange.selectNodeContents(textNode);
    selection.removeAllRanges();
    selection.addRange(newRange);
  }
}

function onTextAlign(e: MouseEvent) {
  const target = e.target as HTMLElement;
  const value = target.dataset.value;
  if (value) setSelectRange({ 'text-align': value, 'display': 'block' }, "style", 'span');
}

function onLineHeight(e: MouseEvent) {
  const target = e.target as HTMLElement;
  const value = target.dataset.value;
  if (value) setSelectRange({ 'line-height': (Number(value) + 8) + 'px' }, "style", 'span');
}

// ================= 颜色面板 =================
function colorBox(color = "rgba(255,0,0,1)") {
  const canvas = colorCanvas.value;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const width = 256;
  const gradientBase = ctx.createLinearGradient(30, 0, width + 30, 0);
  gradientBase.addColorStop(1, color);
  gradientBase.addColorStop(0, "rgba(255,255,255,1)");
  ctx.fillStyle = gradientBase;
  ctx.fillRect(30, 0, width, width);
  const gradientScreen = ctx.createLinearGradient(0, 0, 0, width);
  gradientScreen.addColorStop(0, "rgba(0,0,0,0)");
  gradientScreen.addColorStop(1, "rgba(0,0,0,1)");
  ctx.fillStyle = gradientScreen;
  ctx.fillRect(30, 0, width, width);
}

// ================= 优化：颜色设置（解决颜色无法覆盖的问题） =================
function onSetColor(color: string, close = true) {
  const selection = window.getSelection();
  if (selectedRange.value && (!selection || selection.rangeCount === 0 || selection.getRangeAt(0).collapsed)) {
    selection?.removeAllRanges();
    selection?.addRange(selectedRange.value);
  }

  // 使用 execCommand 处理颜色，浏览器会自动替换旧颜色，绝不会产生 <span style="color:blue"><span style="color:red"> 这种无效嵌套
  if (info.colorType === 'fc') {
    document.execCommand('foreColor', false, `rgba(${color})`);
  } else {
    // hiliteColor 专门用于文本背景色，兼容性极好
    document.execCommand('hiliteColor', false, `rgba(${color})`);
  }

  editor.value?.dispatchEvent(new Event('input', { bubbles: true }));

  if (close) {
    info.show = false;
    info.currtab = "";
  }
}

// ================= 列表与引用 =================
function onSetList(e: MouseEvent) {
  const target = e.target as HTMLElement;
  const type = target.dataset.value;
  if (!type || !selectedRange.value) return;

  const ul = document.createElement(type);
  const newLi = document.createElement('li');
  const currDate = Date.now().toString();
  newLi.setAttribute('data-type', type);
  newLi.setAttribute('data-name', currDate);
  newLi.style.marginLeft = '15px';
  newLi.style.listStyleType = 'inherit';
  newLi.innerHTML = "<span><br></span>";

  ul.appendChild(newLi);
  selectedRange.value.insertNode(ul);

  const selection = window.getSelection();
  if (selection) {
    selectedRange.value.setStart(newLi.lastChild as Node, 0);
    selectedRange.value.setEnd(newLi.lastChild as Node, 0);
    selection.removeAllRanges();
    selection.addRange(selectedRange.value);
  }
}

function onYinYong() {
  info.textTip.show = false;
  editor.value?.focus();
  const selection = window.getSelection();
  let range = selectedRange.value || (selection && selection.rangeCount ? selection.getRangeAt(0) : null);
  if (!range) return;

  const blockquote = document.createElement('blockquote');
  blockquote.style.borderLeft = "4px solid #ccc";
  blockquote.style.margin = "5px 0";
  blockquote.style.backgroundColor = "#f5f5f5";
  blockquote.style.padding = "15px 10px";
  blockquote.innerHTML = "<br>";

  range.insertNode(blockquote);
  const newRange = document.createRange();
  newRange.setStartAfter(blockquote.firstChild as Node);
  newRange.collapse(true);
  selection?.removeAllRanges();
  selection?.addRange(newRange);
}

// ================= 表格处理 =================
function onTableHover(e: MouseEvent) {
  const target = e.target as HTMLElement;
  if (target.dataset.x && target.dataset.y) {
    info.table.x = Number(target.dataset.x);
    info.table.y = Number(target.dataset.y);
  }
}

function onCreateTable(e: MouseEvent) {
  const target = e.target as HTMLElement;
  const rowCount = Number(target?.dataset?.x ?? 0);
  const colCount = Number(target?.dataset?.y ?? 0);
  if (rowCount && colCount) {
    const table = document.createElement('table');
    table.style.borderCollapse = "collapse";
    table.style.width = "100%";
    let tableHtml = "";
    for (let i = 0; i < rowCount; i++) {
      tableHtml += "<tr>";
      for (let y = 0; y < colCount; y++) {
        tableHtml += "<td style='border:1px solid #ddd;padding:7px 4px;'>&nbsp;</td>";
      }
      tableHtml += "</tr>";
    }
    table.innerHTML = tableHtml;

    editor.value?.focus();
    const selection = window.getSelection();
    let range = selectedRange.value || (selection && selection.rangeCount ? selection.getRangeAt(0) : null);
    if (!range) return;

    const div = document.createElement('div');
    div.appendChild(table);
    div.appendChild(document.createElement('br'));
    range.insertNode(div);

    const newRange = document.createRange();
    newRange.setStartAfter(div);
    newRange.collapse(true);
    selection?.removeAllRanges();
    selection?.addRange(newRange);

    onDragTable(table);
    info.show = false;
  }
}

function onDragTable(table: HTMLTableElement) {
  if ((table as any).__hasDragListener) return;
  (table as any).__hasDragListener = true;

  table.addEventListener('mousemove', (e: MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'TD' || target.tagName === 'TH') {
      if (e.offsetY > target.offsetHeight - 10) {
        target.style.cursor = 'row-resize';
        return;
      }
      if (e.offsetX > target.offsetWidth - 10) {
        target.style.cursor = 'col-resize';
        return;
      }
      target.style.cursor = 'default';
    }
  });

  table.addEventListener('mousedown', (e: MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'TD' || target.tagName === 'TH') {
      if (e.offsetY > (target.offsetHeight - 10) || e.offsetX > (target.offsetWidth - 10)) {
        e.preventDefault();
        info.table.isResizing = true;
        info.table.oldX = e.clientX;
        info.table.oldY = e.clientY;
        info.table.cellWidth = target.offsetWidth;
        info.table.cellHeight = target.offsetHeight;
        info.table.width = table.offsetWidth;
        info.table.height = table.offsetHeight;
        info.table.cell = target;

        const tr = target.parentElement as HTMLTableRowElement;
        const cellIndex = Array.from(tr.cells).indexOf(target);

        const mouseMoveHandler = (de: MouseEvent) => {
          de.preventDefault();
          if (info.table.isResizing) {
            Array.from(tr.cells).forEach(item => item.style.height = "");
            if (tr.cells[cellIndex]) {
              tr.cells[cellIndex].style.width = info.table.cellWidth + de.clientX - info.table.oldX + 'px';
            }
            target.style.height = info.table.cellHeight + de.clientY - info.table.oldY + 'px';
            table.style.width = info.table.width + de.clientX - info.table.oldX + 'px';
            table.style.height = info.table.height + de.clientY - info.table.oldY + 'px';
          }
        };

        const mouseUpHandler = () => {
          info.table.isResizing = false;
          cleanupGlobalListeners();
        };

        document.addEventListener('mousemove', mouseMoveHandler);
        document.addEventListener('mouseup', mouseUpHandler);
        currentMouseMoveHandler = mouseMoveHandler;
        currentMouseUpHandler = mouseUpHandler;
      }
    }
  });
}

// ================= 图片/视频/文件上传与缩放（核心修改区） =================
function onImageClick(img: HTMLImageElement | HTMLVideoElement) {
  if ((img as any).__hasClickListener) return;
  (img as any).__hasClickListener = true;

  // 点击事件：显示虚线框，并阻止冒泡防止触发编辑器的点击清除逻辑
  img.addEventListener('click', (e) => {
    e.stopPropagation();
    clearMediaSelection(); // 先清除其他元素的选中
    img.classList.add("imageSelect");
    isMediaSelected = true;
    editor.value?.blur(); // 让编辑器失去焦点，不显示光标
  });

  // 鼠标按下事件：开始拖拽缩放
  img.addEventListener('mousedown', (e: MouseEvent) => {
    let d = getDirection(e, img);
    if (d !== '') {
      e.preventDefault();
      info.imgModify = true;

      let startX = e.clientX;
      let startWidth = img.offsetWidth;
      let isLeftSide = d.indexOf('w') !== -1; // 判断是否是向左拖动

      const mouseMoveHandler = (e: MouseEvent) => {
        if (info.imgModify) {
          let deltaX = e.clientX - startX;
          // 根据拖动方向计算新宽度
          let newWidth = isLeftSide ? startWidth - deltaX : startWidth + deltaX;
          newWidth = Math.max(50, newWidth); // 限制最小宽度为 50px

          img.style.width = newWidth + 'px';
          // 核心：高度设置为 auto，浏览器会自动根据原图比例计算高度，实现等比例缩放
          img.style.height = 'auto';
        }
      };

      const mouseUpHandler = () => {
        img.style.cursor = "default";
        // 注意：这里不要移除 imageSelect 类，保持选中状态，直到用户点击空白处
        info.imgModify = false;
        cleanupGlobalListeners();
      };

      document.addEventListener('mousemove', mouseMoveHandler);
      document.addEventListener('mouseup', mouseUpHandler);
      currentMouseMoveHandler = mouseMoveHandler;
      currentMouseUpHandler = mouseUpHandler;
    }
  });
}

function getDirection(ev: MouseEvent, c: HTMLElement) {
  let xP = ev.offsetX, yP = ev.offsetY, offset = 10, dir = '';
  if (yP < offset) dir += 'n';
  else if (yP > c.offsetHeight - offset) dir += 's';
  if (xP < offset) dir += 'w';
  else if (xP > c.offsetWidth - offset) dir += 'e';
  return dir;
}

function insertImage(url: string) {
  const range = getSavedRange();
  if (!range) return null;
  const img = document.createElement('img');
  img.src = url;
  img.draggable = true;
  img.style.maxWidth = '100%';
  // 移除了 img.style.resize = 'both' 和 overflow，避免与自定义拖拽冲突
  img.id = new Date().getTime().toString();
  range.insertNode(img);

  const selection = window.getSelection();
  const newRange = document.createRange();
  newRange.setStartAfter(img);
  newRange.setEndAfter(img);
  selection?.removeAllRanges();
  selection?.addRange(newRange);
  info.isFile = false;
  return img;
}

function insertVideo(url: string) {
  const range = getSavedRange();
  if (!range) return null;
  const div = document.createElement('div');
  div.style.width = "100%";
  const video = document.createElement('video');
  video.src = url;
  video.controls = true;
  video.style.maxWidth = '100%';
  // 移除了 video.style.resize = 'both'
  video.id = new Date().getTime().toString();
  div.appendChild(video);
  div.appendChild(document.createElement('br'));
  range.insertNode(div);

  const selection = window.getSelection();
  const newRange = document.createRange();
  newRange.setStartAfter(div);
  selection?.removeAllRanges();
  selection?.addRange(newRange);
  editor.value?.focus();
  info.isFile = false;
  return video;
}

function insertFile(url: string, name: string) {
  const range = getSavedRange();
  if (!range) return;
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.innerHTML = `<span style="color:#0000cc;text-decoration: underline">文件：${name}</span>`;
  range.insertNode(link);

  const selection = window.getSelection();
  const newRange = document.createRange();
  newRange.setStartAfter(link);
  selection?.removeAllRanges();
  selection?.addRange(newRange);
  info.isFile = false;
}

function handleFileUpload(file: File, type: 'image' | 'video' | 'file', input: HTMLInputElement) {
  if (!file) return;
  const insertFn = type === 'image' ? insertImage : type === 'video' ? insertVideo : (url: string) => insertFile(url, file.name);
  const clickFn = type === 'file' ? null : onImageClick;

  if (!ps.upFile) {
    if (type === 'file') {
      insertFn(URL.createObjectURL(file));
    } else {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const res = evt.target?.result as string;
        const el = insertFn(res);
        if (el && clickFn) clickFn(el as any);
      };
      reader.readAsDataURL(file);
    }
  } else {
    const fn = ps.upFile(file);
    if (typeof fn === 'string') {
      const el = insertFn(fn);
      if (el && clickFn) clickFn(el as any);
    } else if (fn instanceof Promise) {
      fn.then(res => {
        const el = insertFn(res);
        if (el && clickFn) clickFn(el as any);
      }).catch(err => console.error('Upload failed', err));
    }
  }
  input.value = '';
}

function changeImage(e: Event) {
  const target = e.target as HTMLInputElement;
  handleFileUpload(target.files?.[0] as File, 'image', target);
}

function changeVideo(e: Event) {
  const target = e.target as HTMLInputElement;
  handleFileUpload(target.files?.[0] as File, 'video', target);
}

function changeFile(e: Event) {
  const target = e.target as HTMLInputElement;
  handleFileUpload(target.files?.[0] as File, 'file', target);
}

function onOpenFile(e: MouseEvent) {
  const target = e.target as HTMLElement;
  const value = target.dataset.value;
  if (value) {
    info.fileType = value;
    info.isFile = true;
    if (value.includes('url')) {
      info.show = true;
      info.placeholder = value === 'video-url' ? '输入网络视频链接' : value === 'file-url' ? '输入网络文件链接' : '输入网络图片链接';
    }
  }
}

function onInsertFile() {
  const url = info.fileUrl;
  if (info.fileType === 'image-url') {
    if (!/\.(jpeg|jpg|png|gif|bmp|webp)$/i.test(url)) { info.fileMsg = '图片路径不正确'; return; }
    const img = insertImage(url);
    if (img) onImageClick(img);
  } else if (info.fileType === 'video-url') {
    if (!/\.(mp4|webm|ogg|mov|avi)$/i.test(url)) { info.fileMsg = '视频路径不正确'; return; }
    const video = insertVideo(url);
    if (video) onImageClick(video);
  } else {
    if (/\.(jpeg|jpg|png|gif|bmp|webp)$/i.test(url)) {
      const img = insertImage(url);
      if (img) onImageClick(img);
    } else if (/\.(mp4|webm|ogg|mov|avi)$/i.test(url)) {
      const video = insertVideo(url);
      if (video) onImageClick(video);
    } else {
      insertFile(url, info.fileName);
    }
  }
  info.isFile = false;
  info.fileMsg = '';
}

// ================= 键盘事件 =================
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter') {
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return;
    const range = selection.getRangeAt(0);
    let dom = isListULorOl(range, 'BLOCKQUOTE');

    if (range.startContainer.nodeName === "BLOCKQUOTE" && dom.node === editor.value) {
      e.preventDefault();
      editor.value?.removeChild(range.startContainer);
      const br = document.createElement('br');
      range.insertNode(br);
      range.setStartAfter(br);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    if (range.startContainer.nodeName === "BLOCKQUOTE" && dom.node.nodeName === 'BLOCKQUOTE') {
      e.preventDefault();
      dom.node.removeChild(range.startContainer);
    }
  }
}

function isListULorOl(range: Range, dom = "LI") {
  let topLevelNode = range.commonAncestorContainer;
  let isLi = range.commonAncestorContainer.nodeName === dom;
  if (range.commonAncestorContainer === editor.value) return { isLi, node: topLevelNode };

  while (topLevelNode.parentNode) {
    topLevelNode = topLevelNode.parentNode;
    if (topLevelNode === editor.value || topLevelNode.contentEditable === 'true') break;
    if (topLevelNode.nodeName === dom) {
      isLi = true;
      break;
    }
  }
  return { isLi, node: topLevelNode };
}

// ================= 生命周期与初始化 =================
function onTabSet(type: string) {
  info.textTip.show = false;
  editor.value?.focus();
  if (info.currtab === type) {
    info.show = !info.show;
  } else {
    info.currtab = type;
    info.show = true;
  }
}

onMounted(() => {
  if (mvalue.value && editor.value) {
    editor.value.innerHTML = mvalue.value as string;
    nextTick(() => {
      editor.value?.querySelectorAll('table').forEach(table => onDragTable(table as HTMLTableElement));
      editor.value?.querySelectorAll('img, video').forEach(el => onImageClick(el as HTMLImageElement));
    });
  }

  const canvas = colorCanvas.value;
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;
  const width = 256;
  const gradientBar = ctx.createLinearGradient(0, 0, 0, width);
  gradientBar.addColorStop(0, "#f00");
  gradientBar.addColorStop(1 / 6, "#f0f");
  gradientBar.addColorStop(2 / 6, "#00f");
  gradientBar.addColorStop(3 / 6, "#0ff");
  gradientBar.addColorStop(4 / 6, "#0f0");
  gradientBar.addColorStop(5 / 6, "#ff0");
  gradientBar.addColorStop(1, "#f00");
  ctx.fillStyle = gradientBar;
  ctx.fillRect(0, 0, 20, width);
  colorBox();

  canvas.onclick = e => {
    const coorX = e.offsetX || e.layerX;
    const coorY = e.offsetY || e.layerY;
    const imgData = ctx.getImageData(coorX, coorY, 1, 1);
    const { data } = imgData;
    const rgbaStr = [data[0], data[1], data[2]];
    if (coorX < 20 && coorY >= 0 && coorY < width) {
      colorBox(`rgba(${rgbaStr.join(",")})`);
    } else {
      onSetColor(rgbaStr.toString());
    }
  };

  editor.value?.addEventListener('paste', (e: ClipboardEvent) => {
    const clipboardData = e.clipboardData;
    if (!clipboardData) return;
    for (let v of Array.from(clipboardData.items)) {
      if (v.type.includes('image')) {
        e.preventDefault();
        const blob = v.getAsFile();
        if (!blob) return;
        const reader = new FileReader();
        reader.onload = (evt) => {
          const img = document.createElement('img');
          img.src = evt.target?.result as string;
          const selection = window.getSelection();
          const range = selection?.getRangeAt(0);
          if (range) {
            range.insertNode(img);
            range.setStartAfter(img);
            range.collapse(true);
            selection?.removeAllRanges();
            selection?.addRange(range);
          }
        };
        reader.readAsDataURL(blob);
      }
    }
  });
});
</script>

<style lang='less'>
.editor-body {
  .no-select {
    user-select: none;
    -webkit-user-select: none;
  }

  .imageSelect {
    border: 3px dashed #00afee !important;
    position: relative;
    z-index: 10;
    cursor: move;

    // 移除了 resize: both 和 overflow: auto，完全交由自定义逻辑控制
    &:after {
      z-index: 50;
      display: inline-block;
      position: absolute;
      bottom: -1px;
      right: -1px;
      content: " ";
      width: 0;
      height: 0;
      border-width: 15px 15px 0 0;
      border-style: solid;
      border-color: transparent #00afee transparent transparent;
    }
  }

  .custom-scrollbar {
    overflow-y: auto;
    overflow-x: hidden;

    &::-webkit-scrollbar {
      width: 12px;
    }

    &::-webkit-scrollbar-track {
      background-color: #fff;
    }

    &::-webkit-scrollbar-thumb {
      background-color: #ccc;
      border: 3px solid #fff;
      border-radius: 6px;
    }
  }

  .iconf-hover {
    &:hover {
      background-color: #f5f6f7;
      font-weight: bold;
    }
  }

  .hover-item {
    padding: 6px 10px;
    margin: 0;
    height: 35px;
    color: #666;
    user-select: none;
    -webkit-user-select: none;

    &:hover {
      background-color: #f8f8f8;
      font-weight: bold;
    }
  }

  .ft-filte {
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
  }

  .item-list {
    margin-top: 5px;
    font-size: 12px;
    background-color: #f5f6f7;
    padding-left: 7px;
    display: flex;
    align-items: center;
    cursor: pointer;
    padding-top: 4px;
    padding-bottom: 4px;
    border-radius: 3px;
    position: relative;
  }
}

.selected-range {
  &::selection {
    background-color: #94cfff;
  }
}
</style>