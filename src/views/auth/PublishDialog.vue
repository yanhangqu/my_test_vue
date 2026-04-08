<!-- src/components/PublishDialog.vue -->
<template>
  <teleport to="body">
    <transition name="fade">
      <div v-if="visible" class="fullscreen-wrapper">
        <div class="fullscreen-header">
          <h2></h2>
          <el-icon @click="closeDialog" size="36" color="rgba(255,255,255,0.7)">
            <CircleClose />
          </el-icon>
        </div>
        <div class="fullscreen-content">
          <LoadingOverlay :visible="isLoading" :text="'生成中...'" />
          <div class="video-box">
            <label>发布作品</label>
            <div class="select-box" v-if="isEcom"></div>
            <div class="select-box" v-else>
              <BaseSelect
                v-model:title="plot.title"
                v-model:modelValue="plot.selectedType"
                :options="plot.options"
                @change="onTypeChange"
              />
              <BaseSelect
                v-model:title="category.title"
                v-model:modelValue="category.selectedType"
                :options="category.options"
                @change="category.selectedType = $event"
              />
              <BaseSelect
                v-model:title="workStyle.title"
                v-model:modelValue="workStyle.selectedType"
                :options="workStyle.options"
                @change="workStyle.selectedType = $event"
              />
            </div>
            <div class="video-content">
              <el-upload
                class="upload-video"
                drag
                :auto-upload="false"
                :on-change="handleVideoChange"
                :show-file-list="false"
                accept="video/*"
                v-if="!selectedVideo"
              >
                <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
                <div class="el-upload__text">点击/拖拽上传视频<br />支持MP4、AVI、MOV等格式</div>
              </el-upload>
              <div v-else class="selected-video-preview">
                <video
                  :src="selectedVideo.url"
                  class="video-preview"
                  controls
                  controlsList="nodownload"
                ></video>
                <div class="video-info">
                  <div class="video-name">{{ selectedVideo.name }}</div>
                  <el-button type="danger" @click="removeVideo" size="small">删除</el-button>
                </div>
              </div>
            </div>
          </div>
          <div class="form-container">
            <div class="form-group">
              <label>作品名称</label>
              <el-input
                v-model="form.title"
                type="textarea"
                rows="1"
                placeholder="请输入作品名称"
                class="custom-textarea"
              />
            </div>
            <div class="form-group">
              <label>作品简介</label>
              <el-input
                v-model="form.description"
                type="textarea"
                rows="8"
                placeholder="请输入作品简介"
                class="custom-textarea"
              />
            </div>
            <div class="form-group">
              <label>封面图</label>
              <el-upload
                class="upload-cover"
                drag
                :auto-upload="false"
                :on-change="handleCoverChange"
                :show-file-list="false"
                accept="image/*"
              >
                <div v-if="coverPreview" class="cover-preview">
                  <img :src="coverPreview" alt="封面预览" class="cover-image" />
                </div>
                <template v-else>
                  <el-icon class="el-icon--upload"><upload-filled /></el-icon>
                  <div class="el-upload__text">
                    点击/拖拽/粘贴<br />支持JPG/JPEG/PNG格式，文件大小不超过10MB，尺寸不小于300PX
                  </div>
                </template>
              </el-upload>
            </div>
          </div>
        </div>
        <div class="fullscreen-footer">
          <el-button class="btn cancel-btn" @click="closeDialog">取消</el-button>
          <el-button class="btn publish-btn" @click="publishWork" :loading="publishing">
            {{ publishing ? '发布中...' : '发布作品' }}
          </el-button>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import type { UploadFile } from 'element-plus'
import BaseSelect from '@/components/common/BaseSelect.vue'
import { getPlotEnum, getCategoryEnum, publish } from '@/api/work'
import { getMergeVideo, publishMovie } from '@/api/movie'
import LoadingOverlay from '@/components/common/LoadingOverlay.vue'
const onTypeChange = event => {
  plot.value.selectedType = event
  loadCategoryOptions()
}
// Props
const props = defineProps<{
  visible: boolean
  sceneId: number
  isEcom: boolean
  videoUrl: string
  coverUrl: string
}>()

// Emits
const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'publish', data: PublishData): void
}>()

// Data
const form = reactive({
  title: '',
  description: ''
})

const selectedVideo = ref<VideoItem | null>(null)
const coverPreview = ref<string | null>(null)
const coverFile = ref<File | null>(null)
const videoFile = ref<File | null>(null)
const publishing = ref(false)

const plot = ref({
  title: '剧本类型',
  selectedType: '',
  options: []
})
const category = ref({
  title: '类别',
  selectedType: '',
  options: []
})
const workStyle = ref({
  title: '风格',
  selectedType: '',
  options: []
})

// Types
interface VideoItem {
  url: string
  name: string
  id: string
}

interface PublishData {
  type: number
  categoryId: number
  style: number
  title: string
  description: string
  url: File | null
  bgImg: File | null
}

// Methods
const closeDialog = () => {
  emit('update:visible', false)
  resetForm()
}

const resetForm = () => {
  form.title = ''
  form.description = ''
  selectedVideo.value = null
  coverPreview.value = null
  coverFile.value = null
  videoFile.value = null
}

const handleVideoChange = (uploadFile: UploadFile) => {
  if (!uploadFile.raw) return

  const file = uploadFile.raw
  const isVideo = file.type.startsWith('video/')
  const isLt100M = file.size / 1024 / 1024 < 100

  if (!isVideo) {
    ElMessage.error('上传文件只能是视频格式!')
    return
  }

  if (!isLt100M) {
    ElMessage.error('上传视频大小不能超过 100MB!')
    return
  }

  videoFile.value = file
  selectedVideo.value = {
    url: URL.createObjectURL(file),
    name: file.name,
    id: 'local-' + Date.now()
  }
}

const islocalVideo = ref(true)
const removeVideo = () => {
  selectedVideo.value = null
  videoFile.value = null
  islocalVideo.value = true
}

const handleCoverChange = (uploadFile: UploadFile) => {
  if (!uploadFile.raw) return

  const file = uploadFile.raw
  const isImage = file.type.startsWith('image/')
  const isLt10M = file.size / 1024 / 1024 < 10

  if (!isImage) {
    ElMessage.error('上传封面图片只能是 JPG/PNG 格式!')
    return
  }

  if (!isLt10M) {
    ElMessage.error('上传封面图片大小不能超过 10MB!')
    return
  }

  coverFile.value = file
  coverPreview.value = URL.createObjectURL(file)
}

const isLoading = ref(false)
const publishWork = async () => {
  if (!form.title.trim()) {
    ElMessage.error('请输入作品名称')
    return
  }
  if (!videoFile.value && !props.sceneId) {
    ElMessage.error('请上传视频')
    return
  }

  if (props.sceneId && !selectedVideo.value.url) {
    ElMessage.error('请上传视频')
    return
  }

  publishing.value = true
  const publishData: PublishData = {
    categoryId: plot.value.selectedType
      ? parseInt(plot.value.selectedType)
      : plot.value.selectedType,
    type: category.value.selectedType
      ? parseInt(category.value.selectedType)
      : category.value.selectedType,
    style: workStyle.value.selectedType
      ? parseInt(workStyle.value.selectedType)
      : workStyle.value.selectedType,
    title: form.title,
    description: form.description,
    fileData: videoFile.value,
    fileBgImg: coverFile.value
  }
  //  电商类型的分享
  if (!publishData.fileData) publishData.url = selectedVideo.value.url
  if (!publishData.fileBgImg) publishData.bgImg = coverPreview.value
  try {
    // 如果没有sceneId或者isLocalVideo为true，则上传本地视频
    if (!props.sceneId || islocalVideo.value) {
      publishData.sourceType = 'paint'
      await publishMovie(publishData)
    } else if (!islocalVideo.value) {
      publishData.sourceId = curFilmId.value
      publishData.sourceType = 'film'
      await publishMovie(publishData)
    }
    emit('publish', publishData)
    publishing.value = false
    closeDialog()
    ElMessage.success('作品发布成功!')
  } catch (e) {
    publishing.value = false
  } finally {
    publishing.value = false
  }
}

// 获取剧本类型
const loadOptions = async () => {
  if (!props.visible) return
  try {
    const data = await getPlotEnum({ type: 2 })
    const options = []
    const items = data.info
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      options.push({ value: item.id, label: item.title })
    }
    plot.value.options = options
  } catch (error) {
    console.log(error)
  }
}

// 根据剧本类型获取类别
const loadCategoryOptions = async () => {
  if (!props.visible) return

  try {
    const data = await getPlotEnum({ type: 2, parentId: plot.value.selectedType })
    const options = []
    const items = data.info
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      options.push({ value: item.id, label: item.title })
    }
    category.value.options = options
  } catch (error) {
    console.log(error)
  }
}
// 获取类别和风格
const loadCategoryAndStyleOptions = async () => {
  if (!props.visible) return

  try {
    const data = await getCategoryEnum({ type: 'paint_style' })
    const options = []
    const items = data.info
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      options.push({ value: item.id, label: item.dictName })
    }
    workStyle.value.options = options
  } catch (error) {
    console.log(error)
  }
}

watch(
  () => props.visible,
  newVal => {
    if (newVal) {
      loadOptions()
      loadCategoryAndStyleOptions()
    } else {
      resetForm()
    }
  }
)
const curFilmId = ref(0)
watch(
  () => props.sceneId && props.visible && !props.isEcom,
  async newVal => {
    if (!newVal) return
    if (props.sceneId) {
      // 获取合成后视频信息接口
      try {
        isLoading.value = true
        const { info } = await getMergeVideo({ sceneId: props.sceneId })
        isLoading.value = false
        islocalVideo.value = false
        const { categoryId, type, cover, url, filmId } = info
        plot.value.selectedType = categoryId
        category.value.selectedType = type
        coverPreview.value = cover
        selectedVideo.value = { url }
        curFilmId.value = filmId
      } catch (error) {
        isLoading.value = false
      } finally {
        isLoading.value = false
      }
    }
  }
)

watch(
  () => props.visible && props.isEcom,
  newVal => {
    if (!newVal) return
    if (props.videoUrl) {
      selectedVideo.value = {
        url: props.videoUrl,
        name: 'video',
        id: 'ecom-' + Date.now()
      }
    }
    if (props.coverUrl) {
      coverPreview.value = props.coverUrl
    }
  }
)

// Only load options if component is mounted and visible
onMounted(() => {
  if (props.visible) {
    loadOptions()
  }
})
</script>

<style scoped lang="scss">
/* 淡入淡出动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.8s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.fullscreen-wrapper {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: white;
  z-index: 2000;
  background-color: #151617;
  background-size: 100% 100%;
  background-repeat: no-repeat;

  .fullscreen-header {
    padding: 60px;
    padding-bottom: 44px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .fullscreen-content {
    color: var(--color-text-title);
    padding: 0 150px 160px 150px;
    width: 1920px;
    height: calc(100vh - 240px);
    display: flex;
    justify-content: space-between;
    gap: 30px;

    label {
      display: inline-block;
      font-size: 20px;
      font-weight: bold;
      margin: 20px 0;
    }

    > div {
      flex: 1.2;
      &:last-child {
        flex: 1;
      }
    }

    .video-box {
      .select-box {
        display: flex;
        justify-content: space-around;
      }
      .video-content {
        height: 100%;
        background: #181c24;
        border: 1px solid #1aeef3;
        border-radius: 10px;
        overflow: hidden;

        .upload-video {
          width: 100%;
          height: 100%;

          :deep(.el-upload-dragger) {
            width: 100%;
            height: 100%;
            border: none;
            background: transparent;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;

            .el-icon--upload {
              font-size: 60px;
              color: #1aeef3;
              margin-bottom: 20px;
            }

            .el-upload__text {
              color: var(--color-text-title);
              font-size: 16px;
              line-height: 1.5;
              text-align: center;
            }
          }
        }

        .selected-video-preview {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;

          .video-preview {
            width: 100%;
            height: 500px;
            object-fit: cover;
          }

          .video-info {
            padding: 10px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: rgba(0, 0, 0, 0.7);
            color: white;

            .video-name {
              flex: 1;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
              margin-right: 10px;
            }
          }
        }
      }
    }

    .form-container {
      .custom-textarea :deep(.el-textarea__inner) {
        outline: var(--color-text-title);
        border-color: var(--color-text-title);
        background: #181c24;
        resize: vertical;
        color: white;
      }

      .upload-cover {
        :deep(.el-upload-dragger) {
          border-color: var(--color-text-title);
          background: #181c24;
          padding: 0;
          height: 200px;

          .cover-preview {
            width: 100%;
            height: 200px;
            display: flex;
            align-items: center;
            justify-content: center;

            .cover-image {
              max-width: 100%;
              max-height: 100%;
              object-fit: contain;
            }
          }

          .el-icon--upload {
            font-size: 60px;
            color: #1aeef3;
            margin-bottom: 20px;
          }

          .el-upload__text {
            color: var(--color-text-title);
            font-size: 16px;
            line-height: 1.5;
            text-align: center;
          }
        }
      }
    }
  }

  .fullscreen-footer {
    padding: 0 160px;
    text-align: right;
  }
}

.cancel-btn {
  border-radius: 24px;
}

.publish-btn {
  min-height: 48px;
  border-radius: 24px;
  background: var(--color-button-background-linear-blue);
}
</style>
