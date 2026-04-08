<template>
  <div class="preview-grid" ref="gridContainerRef" @scroll="handleScroll">
    <div
      v-for="(item, itemIndex) in list"
      class="item"
      :key="itemIndex"
      :ref="el => setItemRef(el, itemIndex)"
    >
      <h3>{{ item.title || item.taskTypeDesc || '暂无' }}</h3>
      <div class="item-box">
        <div
          v-for="(img, imgIndex) in item?.results || item?.content"
          :key="imgIndex"
          class="preview-item"
        >
          <img
            :src="img.url"
            v-if="img.status === 2 && !showShareBtn"
            @click="openMediaModal(img.url, 'image')"
          />
          <video
            @mouseenter="handleMouseEnter(itemIndex, imgIndex)"
            @mouseleave="handleMouseLeave(itemIndex, imgIndex)"
            :ref="el => setVideoRef(el, itemIndex, imgIndex)"
            :src="img.url"
            v-if="img.status === 2 && showShareBtn"
            muted
            loop
            @click="openMediaModal(img.url, 'video')"
          ></video>

          <div v-if="img.status === 1" class="loading-placeholder">
            <div class="loading-spinner"></div>
            <div class="loading-text">生成中...</div>
          </div>
          <div v-else-if="img.status === 3" class="loading-placeholder">
            <div class="loading-text">生成失败</div>
          </div>
          <div class="actions">
            <SvgIcon name="aiecommerce-download" @click="handleDownload(img.url)" v-if="img.url" />
            <SvgIcon name="aiecommerce-delete" @click="handleDeleleImg(img.id)" />
          </div>
        </div>
      </div>
      <div class="action-buttons">
        <el-button class="btn" @click="edit(item)">重新编辑</el-button>
        <el-button class="btn" @click="shareVideo(item)" v-if="showShareBtn">分享</el-button>
        <el-button @click="handleDeleleRecord(item)" class="btn">删除</el-button>
      </div>
    </div>
    <!-- 返回底部按钮 -->
    <div v-if="showBackToBottomBtn" class="back-to-bottom-btn" @click="scrollToLastItem">
      回到底部<el-icon><Bottom /></el-icon>
    </div>
    <!-- 发布作品弹窗 -->
    <PublishDialog
      v-model:visible="publishDialogVisible"
      :sceneId="curSceneId"
      :videoUrl="pubVideoUrl"
      :coverUrl="pubCoverUrl"
      :isEcom="true"
    />
  </div>
  <MediaModal
    :visible="modalVisible"
    :media-url="currentMediaUrl"
    :media-type="mediaType"
    @close="closeMediaModal"
  />
</template>

<script lang="ts" setup>
import { ref, nextTick } from 'vue'
import { deleteImage, deleteRecord, deleteVideo, deleteVideoRecord } from '@/api/ecommerce'
import { ElMessage, ElMessageBox } from 'element-plus'
import SvgIcon from '../SvgIcon.vue'
import PublishDialog from '@/views/auth/PublishDialog.vue'
import MediaModal from './MediaModal.vue'
const modalVisible = ref(false)
const currentMediaUrl = ref('')
const mediaType = ref('')
const openMediaModal = (url, type) => {
  currentMediaUrl.value = url
  mediaType.value = type
  modalVisible.value = true
}
const closeMediaModal = () => {
  modalVisible.value = false
}
const publishDialogVisible = ref(false)
/**
 * 1.显示弹窗
 */
const publishVideo = () => {
  publishDialogVisible.value = true
}
const curSceneId = ref(null)
const pubCoverUrl = ref('')
const pubVideoUrl = ref('')
const itemRefs = ref([])
const setItemRef = (el, index) => {
  if (el) {
    itemRefs.value[index] = el
  }
}
const showBackToBottomBtn = ref(false)
const gridContainerRef = ref(null)

const scrollToLastItem = async () => {
  await nextTick()
  const lastItem = itemRefs.value[0]
  if (lastItem) {
    lastItem.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }
}

// 滚动事件处理
const handleScroll = () => {
  if (gridContainerRef.value) {
    const { scrollTop, scrollHeight, clientHeight } = gridContainerRef.value
    // 当滚动位置不是在底部时显示按钮
    const isAtBottom = Math.abs(scrollHeight - scrollTop - clientHeight) < 50
    showBackToBottomBtn.value = !isAtBottom
  }
}
const props = defineProps<{
  list: string[]
  showShareBtn: boolean
}>()
const emit = defineEmits<{
  (e: 'refresh'): void
  (e: 'share', id: string): void
  (e: 'edit', item: any): void
}>()
const videoRefs = ref(new Map())

const setVideoRef = (el, itemIndex, imgIndex) => {
  if (el) {
    const key = `${itemIndex}-${imgIndex}`
    videoRefs.value.set(key, el)
  }
}

const handleMouseEnter = (itemIndex, imgIndex) => {
  const key = `${itemIndex}-${imgIndex}`
  const video = videoRefs.value.get(key)
  if (video) {
    video.play()
  }
}

const handleMouseLeave = (itemIndex, imgIndex) => {
  const key = `${itemIndex}-${imgIndex}`
  const video = videoRefs.value.get(key)
  if (video) {
    video.pause()
  }
}
const handleDeleleRecord = async item => {
  // 弹框确认是否删除
  ElMessageBox.confirm(
    '确定要删除吗？此操作不可撤销！', // 提示内容
    '警告', // 标题
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning' // 显示警告图标
    }
  ).then(async () => {
    try {
      if (props.showShareBtn) {
        await deleteVideoRecord({ sourceId: item.sourceId })
      } else {
        await deleteRecord({ sourceId: item.id })
      }
      ElMessage.success('删除成功')
      await emit('refresh')
    } catch (e) {
      console.error(e)
    } finally {
    }
  })
}
const handleDownload = url => {
  const link = document.createElement('a')
  link.href = url
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
const handleDeleleImg = async id => {
  // 弹框确认是否删除
  ElMessageBox.confirm(
    '确定要删除吗？此操作不可撤销！', // 提示内容
    '警告', // 标题
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning' // 显示警告图标
    }
  ).then(async () => {
    try {
      if (props.showShareBtn) {
        await deleteVideo({ id: id })
      } else {
        await deleteImage({ id: id })
      }
      ElMessage.success('删除成功')
      // 删除之后，重新请求接口查询
      await emit('refresh')
    } catch (e) {
      console.error(e)
    } finally {
    }
  })
}
const edit = async item => {
  emit('edit', { ...item })
}
// 分享视频
const shareVideo = async (item: any) => {
  console.log(item)
  if (item.content && item.content.length > 0) {
    const { id, cover, url } = item.content[0]
    curSceneId.value = id
    pubCoverUrl.value = cover
    pubVideoUrl.value = url
  }
  publishVideo()
  emit('share', item.id)
}
</script>

<style scoped lang="scss">
.preview-grid {
  margin-bottom: 20px;
  height: 100%;
  overflow: auto;
  display: flex;
  flex-direction: column-reverse;
  justify-content: flex-start;
  .item {
    display: flex;
    flex-direction: column;
    margin-bottom: 20px;
    h3 {
      margin-bottom: 10px;
    }
    .item-box {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
  }
  .back-to-bottom-btn {
    position: fixed;
    bottom: 20px;
    right: 20px;
    background-color: var(--color-button-background-transparent);
    color: white;
    padding: 10px 15px;
    border-radius: 30px;
    cursor: pointer;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    font-size: 14px;
  }

  .back-to-bottom-btn:hover {
    opacity: 0.8;
  }
}

.preview-item {
  position: relative;
  overflow: hidden;
  .loading-placeholder {
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 220px;
    height: 300px;
    background: var(--color-button-background-transparent);
    margin-bottom: 5px;
  }
  .loading-spinner {
    width: 30px;
    height: 30px;
    border: 3px solid rgba(255, 255, 255, 0.3);
    border-top: 3px solid #409eff;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 10px;
  }

  .loading-text {
    color: #fff;
    font-size: 14px;
  }

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
  img {
    border-radius: 8px;
    width: 280px;
    height: auto;
    // height: 300px;
    object-fit: cover;
    cursor: pointer;
  }
  video {
    cursor: pointer;
    border-radius: 8px;
    width: 320px;
    // height: 180px;
    height: auto;
    object-fit: cover;
  }
  .actions {
    position: absolute;
    bottom: 10px;
    right: 10px;
    display: flex;
    gap: 5px;
    opacity: 0;
    transition: opacity 0.3s;
    svg {
      width: 30px;
      height: 30px;
      cursor: pointer;
      &:hover {
        opacity: 0.8;
      }
    }
  }

  &:hover .actions {
    opacity: 1;
  }
}

.action-buttons {
  .btn {
    min-height: 40px;
    color: #ffffff;
    background: var(--color-button-background-transparent) !important;
  }
}
</style>
