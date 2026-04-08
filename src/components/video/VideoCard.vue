<template>
  <!-- <div class="video-card" :class="{ 'is-playing': video.playing }" :style="cardStyle"> -->
  <div
    class="video-card"
    :class="{ 'is-playing': video.playing }"
    :style="{ gridRowEnd: `span ${gridSpan}` }"
    @click="openVideoDetail"
    @mouseenter="handleMouseEnterCard"
    @mouseleave="handleMouseLeaveCard"
  >
    <div class="video-wrapper" :class="{ 'video-wrapper-expand': isDetailVisible }">
      <!-- 先用img加载poster -->
      <img
        class="cover"
        ref="posterImage"
        :src="video.bgImgWmk"
        @load="onPosterLoaded"
        @error="onPosterError"
        :loading="index < 6 ? 'eager' : 'lazy'"
        style="visibility: hidden; position: absolute"
      />
      <video
        v-show="posterLoaded"
        ref="videoElement"
        :src="video.urlWmk"
        :poster="video.bgImgWmk"
        preload="none"
        loop
        muted
        playsinline
        @mouseenter="handleMouseEnter"
        @mouseleave="handleMouseLeave"
      ></video>
      <!-- 加载中的占位符 -->
      <div v-show="!posterLoaded" class="loading-placeholder">缩略图加载中...</div>
      <div class="video-info">
        <div class="left-box">
          <el-avatar :size="30" :src="video?.userInfo.avatar" class="avatar" />{{
            video.userInfo.nickName
          }}
        </div>
        <div class="right-box">
          <SvgIcon
            name="aivideo-delete"
            size="16"
            class="fav-icon delete-icon"
            @click.stop="deleteVideo(video)"
            v-if="type === 'published'"
          />
          <span class="video-fav-count"
            ><SvgIcon
              name="index-favourite"
              size="16"
              class="fav-icon"
              v-if="!video.userAction?.isLiked"
            /><SvgIcon
              name="index-favourited"
              size="16"
              class="fav-icon"
              v-if="video.userAction?.isLiked"
            />{{ video.likeCount }}</span
          >
          <span class="video-duration">{{ video.durationFormat }}</span>
        </div>
      </div>
    </div>
    <div ref="detailElement" class="detail expand" :class="{ 'detail-visible': isDetailVisible }">
      <div class="content">
        <span class="el-text is-line-clamp title" style="-webkit-line-clamp: 1">{{
          video.title
        }}</span
        ><span class="el-text is-line-clamp introduction" style="-webkit-line-clamp: 1">{{
          video.description
        }}</span>
      </div>
    </div>
  </div>
  <VideoDetailModal v-model:visible="isVisible" :video="props.video" />
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed, watch } from 'vue'
import debounce from 'lodash/debounce'
import VideoDetailModal from './VideoDetailModal.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import SvgIcon from '../SvgIcon.vue'
import { deletePublishedVideo } from '@/api/user'
const props = defineProps({
  video: {
    type: Object,
    required: true
  },
  index: {
    type: Number,
    default: 0
  },
  type: {
    type: String,
    default: ''
  }
})

const isVisible = ref(false)
const isDetailVisible = ref(true)
const detailElement = ref(null)

const openVideoDetail = () => {
  console.log('Opening video detail for:', props.video)
  isVisible.value = true
}
const emit = defineEmits(['delete'])
const deleteVideo = video => {
  ElMessageBox.confirm('确定要删除吗？此操作不可撤销！', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    const { info } = await deletePublishedVideo({ id: video.id })
    if (info) {
      ElMessage.success('删除成功！')
      emit('delete', video)
    }
  })
}

const closeVideoDetail = () => {
  isVisible.value = false
}

// const handleMouseEnterCard = () => {
//   isDetailVisible.value = true
// }

// const handleMouseLeaveCard = () => {
//   isDetailVisible.value = false
// }

const posterLoaded = ref(false)
const posterError = ref(false)
const posterImage = ref(null)
const gridSpan = ref(113) // 默认值

const onPosterLoaded = () => {
  if (!posterImage.value) return
  // 1. 获取实际尺寸
  const renderedHeight = posterImage.value.clientHeight
  const renderedWidth = posterImage.value.clientWidth
  const expandHeight = 72
  const height = (renderedHeight / renderedWidth) * 356
  if (!height) return
  // 3. 计算总行数
  const rowHeight = 1
  const GRID_GAP = 4
  if (isDetailVisible.value) {
    gridSpan.value =
      expandHeight / GRID_GAP + Math.round((height + GRID_GAP) / (rowHeight + GRID_GAP))
    gridSpan.value = gridSpan.value - 3
  } else {
    gridSpan.value = Math.round((height + GRID_GAP) / (rowHeight + GRID_GAP))
  }
  posterLoaded.value = true
}

watch(
  () => isDetailVisible.value,
  newValue => {
    const renderedHeight = posterImage.value.clientHeight
    const renderedWidth = posterImage.value.clientWidth
    const expandHeight = 72
    const height = (renderedHeight / renderedWidth) * 356
    if (!height) return
    // 3. 计算总行数
    const rowHeight = 1
    const GRID_GAP = 4
    if (newValue) {
      gridSpan.value =
        expandHeight / GRID_GAP + Math.round((height + GRID_GAP) / (rowHeight + GRID_GAP))
      gridSpan.value = gridSpan.value - 3
    } else {
      gridSpan.value = Math.round((height + GRID_GAP) / (rowHeight + GRID_GAP))
    }
    posterLoaded.value = true
  }
)

const onPosterError = () => {
  posterError.value = true
  // 可以在这里显示错误占位图
}

const videoElement = ref(null)

const cardStyle = computed(() => ({
  gridRowEnd: `span ${gridSpan}`,
  animationDelay: `${props.index * 0.05}s`
}))

const formatDuration = seconds => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

let debouncedPlay = null // 防抖函数
// 初始化防抖（在 onMounted 或模板渲染后）
const initDebounce = () => {
  debouncedPlay = debounce(
    () => {
      if (videoElement.value?.paused) {
        videoElement.value.play()
      }
    },
    1000, // 悬停 1s 后才播放
    { leading: false, trailing: true }
  )
}

// 鼠标悬停时触发防抖
const handleMouseEnter = () => {
  if (!debouncedPlay) initDebounce()
  debouncedPlay() // 开始 1s 防抖
}

// 鼠标移出时立即暂停 + 取消未执行的播放
const handleMouseLeave = () => {
  if (debouncedPlay) {
    debouncedPlay.cancel() // 取消未执行的 play()
  }
  if (videoElement.value && !videoElement.value.paused) {
    videoElement.value.pause() // 立即暂停
  }
}

// 当视频离开视口时暂停
let observer
onMounted(() => {
  observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting && !videoElement.value.paused) {
          videoElement.value.pause()
        }
      })
    },
    { threshold: 0.1 }
  )
  observer.observe(videoElement.value)
})

onBeforeUnmount(() => {
  if (observer) {
    observer.disconnect()
  }
  if (debouncedPlay) debouncedPlay.cancel()
})
</script>

<style scoped lang="scss">
.video-card {
  width: 350px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border-radius: 3px;
  overflow: hidden;
  // box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
  position: relative;
  transform: translateY(20px);
  opacity: 0;
  animation: fadeInUp 0.5s forwards;
  cursor: pointer;

  &.is-playing {
    box-shadow: 0 0 0 2px rgba(78, 205, 196, 0.5);
  }
  &:hover {
    .right-box {
      .delete-icon {
        opacity: 1;
      }
    }
  }
}

@keyframes fadeInUp {
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.video-wrapper {
  position: relative;
  width: 100%;

  background-size: cover;
  background-position: center;
  .cover {
    object-fit: cover;
  }
  video {
    top: 0;
    left: 0;
    width: 100%;
    object-fit: cover;
  }
  .loading-placeholder {
    text-align: center;
    line-height: 500px;
  }
}
.video-wrapper-expand {
  height: calc(100% - 72px);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.video-info {
  position: absolute;
  bottom: 10px;
  padding: 0 10px;
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 999;
  .left-box,
  .right-box {
    display: flex;
    align-items: center;
    .avatar {
      margin-right: 4px;
    }
    .video-fav-count {
      display: flex;
      align-items: center;
    }
    .fav-icon {
      padding-right: 4px;
    }
    .delete-icon {
      margin-right: 4px;
      opacity: 0;
    }
  }
  .video-duration {
    padding-left: 10px;
  }
}

.expand {
  height: 72px;
  opacity: 0;
  transform: translateY(10px);
  transition: all 0.3s ease;
  visibility: hidden;

  &.detail-visible {
    opacity: 1;
    transform: translateY(0);
    visibility: visible;
  }

  &::before {
    content: '';
    position: absolute;
    bottom: 72px;
    left: 0;
    width: 100%;
    height: 80px;
    background: linear-gradient(to top, #1f2224, #1f222400);
    z-index: 2;
  }
  .content {
    height: 100%;
    padding: 12px 16px 16px;
    -webkit-backdrop-filter: blur(180px);
    backdrop-filter: blur(180px);
    background: #1f2224;
    z-index: 2;
    border-radius: inherit;
    display: flex;
    flex-direction: column;
    gap: 4px;
    position: relative;
    .title {
      width: 100%;
      line-height: 20px;
      height: 20px; /* 固定高度，避免 CLS */
      font-weight: 600;
      font-size: 13px;
      color: var(--color-text-primary);
      pointer-events: none;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .introduction {
      width: 100%;
      height: 20px; /* 固定高度，避免 CLS */
      color: var(--color-text-primary);
      font-size: 12px;
      line-height: 20px;
      pointer-events: none;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}
</style>
