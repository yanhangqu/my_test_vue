<template>
  <div class="sidebar">
    <div class="title-container">
      <h3 class="title">
        <span>{{ shot?.shotNumName }}</span
        >&nbsp;&nbsp;&nbsp;&nbsp;<span :title="shot?.shotName">{{ shot?.shotName }}</span>
      </h3>
      <div class="tab">
        <!-- <div :class="!isMouth ? 'is-selected' : ''" @click="changeTab('picture')">
          <el-icon class="copy-icon"> <CopyDocument /> </el-icon>画面
        </div>
        <div
          :class="isMouth ? 'is-selected' : ''"
          @click="changeTab('mouth')"
          v-if="route.path.includes('aimovie')"
        >
          <SvgIcon name="aimovie-mouth" /> 配音对口型
        </div> -->
        <div :class="isImage ? 'is-selected' : ''" @click="changeTabType('image')">
          <el-icon class="copy-icon"> <Picture /> </el-icon>分镜图
        </div>
        <div :class="!isImage ? 'is-selected' : ''" @click="changeTabType('video')">
          <el-icon class="copy-icon"> <VideoCamera /> </el-icon> 视频
        </div>
      </div>
    </div>
    <div class="history" v-if="!isMouth" ref="scrollElement">
      <template v-for="(item, index) in filterShots" :key="index">
        <div
          class="shot-meta shot-config"
          @mouseenter="showCopyButton(index)"
          @mouseleave="hideCopyButton"
        >
          <p class="title">
            <strong
              >{{
                item?.type === 'video' || item?.type === 'lipSync' ? '视频' : '图片'
              }}提示词</strong
            >
            <transition name="fade">
              <el-icon
                v-if="activeCopyIndex === index"
                class="copy-icon"
                @click="copyPrompt(item.prompt)"
              >
                <CopyDocument />
              </el-icon>
            </transition>
          </p>
          <p>
            {{ item?.prompt || '暂无' }}
          </p>
          <div
            class="shot-preview"
            @mouseenter="showApplyButton(index)"
            @mouseleave="hideApplyButton"
          >
            <template v-if="item?.url">
              <video
                v-if="item?.type === 'video' || item?.type === 'lipSync'"
                :src="item?.url"
                controls
                :poster="item.cover"
                preload="none"
                class="preview-video"
              ></video>
              <img v-else-if="item?.type === 'image'" :src="item?.url" class="preview-img" />
            </template>
            <template v-else-if="!item?.url && item?.type">
              <div class="loading-container" v-if="item.status === 1">
                <div class="loading-spinner"></div>
                <span class="loading-text">生成中...</span>
              </div>
              <div class="loading-container" v-else-if="item.status === 3">
                <span class="loading-text">{{ item.errorMsg }}</span>
              </div>
            </template>
            <!-- 应用按钮 - 仅在图片类型且鼠标悬停时显示 -->
            <transition name="fade">
              <div
                v-if="activeApplyIndex === index"
                class="apply-button"
                @click="applyImageContent(item)"
              >
                <el-icon><Picture /></el-icon>
                应用
              </div>
            </transition>
          </div>
        </div>
      </template>
    </div>
    <div class="shot-search-container shot-config" v-if="!isMouth">
      <div v-if="uploadedImage" class="image-wrapper">
        <img :src="uploadedImage" class="uploaded-image" />
      </div>
      <SvgIcon v-else name="aimovie-file" class="upload-file" @click="upload" />
      <el-input
        v-model="editContent"
        type="textarea"
        rows="5"
        placeholder="输入你想要对当前画面修改的内容"
        class="edit-input"
      />
      <div class="button-group">
        <div class="left-box">
          <BaseSelect1
            :modelValue="filterParams.taskType"
            placement="top-start"
            :options="filterParams.typeOptions"
            @change="onTypeChange"
          />
          <div class="style-btn" @click="openStyleModal">
            {{
              selectedStyleName ||
              shot?.styleName ||
              shot?.imageSelected?.style?.styleName ||
              '风格'
            }}
          </div>
          <BaseSelect1
            :modelValue="filterParams.aspectRatio"
            placement="top-start"
            :options="filterParams.sizeOptions"
            @change="filterParams.aspectRatio = $event"
          />
          <BaseSelect1
            v-if="!hideDuration"
            :modelValue="filterParams.videoDuration"
            placement="top-start"
            :options="filterParams.durationOptions"
            @change="onDurationChange"
          />
          <BaseSelect1
            :modelValue="filterParams.count"
            placement="top-start"
            :options="filterParams.countOptions"
            @change="filterParams.count = $event"
          />
        </div>
        <div class="right-box">
          {{ coin * filterParams.count }}星币
          <SvgIcon name="aimovie-send" @click="generate" />
        </div>
      </div>
    </div>
    <VoiceSettings
      v-if="isMouth"
      :shotId="shot.id"
      :duration="shot.duration"
      @generate-video="handleGenerateVideo"
      @update-dialogue="handleDialogueUpdate"
    />
    <RoleStyle
      @style-selected="handleStyleSelected"
      @closeDialog="handleCloseDialog"
      :styleId="curStyleId"
      :isStyleModalOpen="isStyleModalOpen"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { PropType } from 'vue'
import { CopyDocument, Picture, VideoCamera } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import BaseSelect1 from '@/components/common/BaseSelect1.vue'
import SvgIcon from '../SvgIcon.vue'
import VoiceSettings from './VoiceSettings.vue'
import { createTextLipTask } from '@/api/movie'
import { getCoin } from '@/api/movie'
import RoleStyle from '@/components/ai-movie/RoleStyle.vue'
import { useRoute } from 'vue-router'
const isStyleModalOpen = ref(false)
const openStyleModal = () => {
  isStyleModalOpen.value = true
}
const handleCloseDialog = () => {
  isStyleModalOpen.value = false
}
const curStyleId = ref(null)
const selectedStyleName = ref('')
const handleStyleSelected = (id: number, name: string) => {
  curStyleId.value = id
  selectedStyleName.value = name
}
const coin = ref(0)
const getCoinCount = async type => {
  const { info } = await getCoin({ type: type })
  coin.value = info
}
getCoinCount(2)
const hideDuration = ref(true)
const onTypeChange = event => {
  filterParams.value.taskType = event

  if (event === 'AIIMAGE') {
    getCoinCount(2)
    hideDuration.value = true
  } else {
    hideDuration.value = false
    if (route.path.includes('aianime')) {
      getCoinCount(12)
      filterParams.value.videoDuration = 'DURATION_4S'
    } else {
      getCoinCount(3)
      filterParams.value.videoDuration = 'DURATION_5S'
    }
  }
}
const onDurationChange = event => {
  filterParams.value.videoDuration = event
  switch (event) {
    case 'DURATION_5S':
      getCoinCount(3)
      break
    case 'DURATION_10S':
      getCoinCount(5)
      break
    case 'DURATION_4S':
      getCoinCount(12)
      break
    case 'DURATION_8S':
      getCoinCount(13)
      break
    case 'DURATION_12S':
      getCoinCount(14)
      break
  }
}
const handleGenerateVideo = async params => {
  const { info } = await createTextLipTask(params)
  changeTab('picture')
  emit('generate-lip', info.sourceId)
}
const filterParams = ref({
  taskType: 'AIIMAGE',
  typeOptions: [
    {
      label: '视频',
      value: 'AIVIDEO'
    },
    {
      label: '图片',
      value: 'AIIMAGE'
    }
  ],
  aspectRatio: '16:9',
  sizeOptions: [
    {
      label: '16:9',
      value: '16:9'
    },
    {
      label: '9:16',
      value: '9:16'
    },
    {
      label: '4:3',
      value: '4:3'
    },
    {
      label: '3:4',
      value: '3:4'
    },
    {
      label: '1:1',
      value: '1:1'
    }
  ],
  videoDuration: 'DURATION_5S',
  durationOptions: [
    {
      label: '5s',
      value: 'DURATION_5S'
    },
    {
      label: '10s',
      value: 'DURATION_10S'
    }
  ],
  count: '1',
  countOptions: [
    {
      label: '1个',
      value: '1'
    },
    {
      label: '2个',
      value: '2'
    },
    {
      label: '3个',
      value: '3'
    },
    {
      label: '4个',
      value: '4'
    }
  ]
})
const route = useRoute()
// 如果是动漫，比例只有16：9和9：16
if (route.path.includes('aianime')) {
  filterParams.value.sizeOptions = [
    {
      label: '16:9',
      value: '16:9'
    },
    {
      label: '9:16',
      value: '9:16'
    }
  ]
  filterParams.value.videoDuration = 'DURATION_4S'
  filterParams.value.durationOptions = [
    {
      label: '4s',
      value: 'DURATION_4S'
    },
    {
      label: '8s',
      value: 'DURATION_8S'
    },
    {
      label: '12s',
      value: 'DURATION_12S'
    }
  ]
}
const isMouth = ref(false)
const isImage = ref(true)
const changeTab = (type: string) => {
  if (type === 'picture') isMouth.value = false
  else if (type === 'mouth') isMouth.value = true
}

interface Shot {
  id: number
  type: 'image' | 'video'
  src: string
  subtitle: string
  prompt?: string
  url?: string
}

const props = defineProps({
  shot: {
    type: Object,
    required: true
  },
  shots: {
    type: Array as PropType<Shot[]>,
    required: true
  }
})

let filterShots = computed(() => {
  return props.shots.filter(item => (isImage.value ? item.type !== 'video' : item.type === 'video'))
})
const changeTabType = (type: string) => {
  if (type === 'image') {
    isImage.value = true
  } else if (type === 'video') {
    isImage.value = false
  }
  scrollToBottom()
}
watch(
  () => props.shot?.id,
  newVal => {
    if (newVal) {
      curStyleId.value = props.shot?.styleId
      selectedStyleName.value = props.shot?.styleName
      scrollToBottom()
      uploadedImage.value = null
      editContent.value = ''
    }
  }
)

const editContent = ref('')
const activeCopyIndex = ref(-1)
const activeApplyIndex = ref(-1)
const emit = defineEmits(['generate', 'apply', 'generate-lip'])
const scrollElement = ref(null)

const generate = () => {
  const { taskType, aspectRatio, videoDuration, count } = filterParams.value
  emit('generate', {
    prompt: editContent.value,
    taskType,
    styleId: curStyleId.value,
    aspectRatio,
    videoDuration,
    count,
    refImg: uploadedImage.value
  })
  // 清除当前input框和uploadedImage
  uploadedImage.value = null
  editContent.value = ''
  scrollToBottom()
}

const scrollToBottom = () => {
  // 滚动到页面底部
  setTimeout(() => {
    if (scrollElement.value) {
      scrollElement.value.scrollTo({
        top: scrollElement.value.scrollHeight + 380,
        behavior: 'smooth'
      })
    }
  }, 1000)
}
const showCopyButton = (index: number) => {
  activeCopyIndex.value = index
}

const hideCopyButton = () => {
  activeCopyIndex.value = -1
}

const showApplyButton = (index: number) => {
  activeApplyIndex.value = index
}

const hideApplyButton = () => {
  activeApplyIndex.value = -1
}

const uploadedImage = ref('') // 存储上传的图片URL

const applyImageContent = (item: Shot) => {
  if (item.type === 'image') {
    editContent.value = item.prompt
    ElMessage.success('已应用到输入框')
    uploadedImage.value = item.url
  }
  emit('apply', item)
}
const copyPrompt = async (prompt: string | undefined) => {
  if (!prompt) {
    ElMessage.warning('没有内容可复制')
    return
  }

  try {
    await navigator.clipboard.writeText(prompt)
    ElMessage.success('复制成功')
  } catch (err) {
    // 降级处理：使用传统方式复制
    fallbackCopyTextToClipboard(prompt)
  }
}

const fallbackCopyTextToClipboard = (text: string) => {
  const textArea = document.createElement('textarea')
  textArea.value = text

  // 避免滚动到底部
  textArea.style.top = '0'
  textArea.style.left = '0'
  textArea.style.position = 'fixed'
  textArea.style.opacity = '0'

  document.body.appendChild(textArea)
  textArea.focus()
  textArea.select()

  try {
    const successful = document.execCommand('copy')
    if (successful) {
      ElMessage.success('复制成功')
    } else {
      ElMessage.error('复制失败')
    }
  } catch (err) {
    ElMessage.error('复制失败')
  }

  document.body.removeChild(textArea)
}
</script>

<style scoped lang="scss">
.sidebar {
  width: 500px;
  background: #1c1c1c;
  padding: 20px 10px;
  margin-top: -95px;
  position: relative;
  height: calc(100% - 12px);
  .title-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    .title {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      flex: 1;
    }
  }
  strong {
    font-size: 18px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    width: 240px;
  }
  .tab {
    display: flex;
    gap: 10px;
    > div {
      cursor: pointer;
      height: 40px;
      line-height: 40px;
      min-width: 80px;
      padding: 0 16px;
      background: rgba(255, 255, 255, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      color: var(--color-text-primary);
      &:hover,
      &.is-selected {
        color: var(--color-button-background-linear-green1);
      }
    }
  }
  .history {
    height: calc(100% - 270px);
    overflow: auto;
  }
}
.shot-config {
  background: #282a30;
  padding: 12px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  .title {
    display: flex;
    justify-content: space-between;
    position: relative;

    .copy-icon {
      cursor: pointer;
      color: #00ffcc;
      font-size: 16px;
      transition: all 0.2s ease;

      &:hover {
        transform: scale(1.1);
        color: #00bfff;
      }
    }
  }
  p {
    font-size: 18px;
  }
  p strong {
    color: var(--color-text-title);
    font-size: 18px;
    margin-bottom: 5px;
  }
}
.shot-meta {
  margin-bottom: 8px;
  color: var(--color-text-primary);
  font-size: 14px;
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 0 8px rgba(0, 255, 204, 0.3);
  }
  &:last-child {
    margin-bottom: 100px;
  }
}
.shot-search-container {
  position: absolute;
  right: 10px;
  left: 10px;
  bottom: 10px;
  height: 220px;
  overflow: visible;
  padding-top: 38px;
  border-radius: 20px;
  .image-wrapper {
    img {
      width: 82px;
      height: 96px;
      position: absolute;
      top: -60px;
      z-index: 100;
      rotate: -18deg;
      scale: 0.74;
    }
  }
  .upload-file {
    position: absolute;
    top: -60px;
    width: 82px;
    height: 96px;
    z-index: 100;
  }
  .button-group {
    display: flex;
    justify-content: space-between;
    align-items: center;
    > div {
      display: flex;
    }
    .left-box {
      gap: 8px;
      .base-select1 {
        min-width: 64px;
        max-width: 100px;
        :deep(.el-select__wrapper) {
          padding: 0;
          height: 20px;
        }
      }
      .style-btn {
        padding: 0 12px;
        border-radius: 4px;
        height: 32px;
        line-height: 32px;
        background: var(--color-button-background-transparent);
        cursor: pointer;
      }
    }
    .right-box {
      display: flex;
      gap: 8px;
      align-items: center;
      color: var(--color-button-background-linear-green1);
      svg {
        cursor: pointer;
      }
    }
  }
}
.shot-preview {
  width: 100%;
  border-radius: 4px;
  text-align: center;
  margin-top: 10px;
  position: relative;
  video,
  img {
    border-radius: 10px;
    width: 100%;
    object-fit: contain;
  }
  .apply-button {
    position: absolute;
    top: 8px;
    right: 8px;
    background: rgba(0, 0, 0, 0.7);
    color: white;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    cursor: pointer;
    transition: all 0.2s ease;
    z-index: 10;
    display: flex;
    align-items: center;
    &:hover {
      background: rgba(0, 0, 0, 0.9);
      transform: scale(1.05);
    }
  }
}
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 200px;
}

.loading-spinner {
  width: 30px;
  height: 30px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: #00ffcc;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

.loading-text {
  color: #ffffff;
  font-size: 14px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.edit-input {
  margin-bottom: 8px;
  :deep(.el-textarea__inner) {
    outline: none;
    border: none;
    box-shadow: none;
    resize: none;
    background: none;
  }
}
:deep(.el-textarea__inner) {
  background: var(--color-button-background-transparent);
}
.convert-btn {
  width: 100%;
}

// 淡入淡出动画
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
