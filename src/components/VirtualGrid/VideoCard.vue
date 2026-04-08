<template>
  <div class="video-card" :style="itemStyle" ref="itemRef">
    <div class="video-wrapper">
      <!-- 先用img加载poster -->
      <img
        class="cover"
        ref="posterImage"
        :src="item.thumbnail"
        @load="onPosterLoaded"
        @error="onPosterError"
        style="visibility: hidden; position: absolute"
      />
      <video
        v-show="posterLoaded"
        ref="videoElement"
        :src="item.url"
        :poster="item.thumbnail"
        preload="auto"
        loop
        muted
        playsinline
        @mouseenter="handleMouseEnter"
        @mouseleave="handleMouseLeave"
      ></video>
      <!-- 加载中的占位符 -->
      <div v-show="!posterLoaded" class="loading-placeholder">缩略图加载中...</div>
    </div>
    <div class="duration-badge">{{ item.duration }}</div>
    <div class="video-info">
      <div class="video-meta">
        <span>{{ item.author }}</span>
        <div class="video-stats">
          <span><i class="el-icon-view"></i> {{ item.views }}</span>
          <span><i class="el-icon-star-off"></i> {{ item.likes }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import debounce from 'lodash/debounce'

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  index: {
    type: Number,
    default: 0
  },
  itemHeight: {
    type: Number,
    required: true
  }
})

const posterLoaded = ref(false)
const posterError = ref(false)
const posterImage = ref(null)
const gridSpan = ref(8) // 默认值
const itemStyle = computed(() => ({
  gridRowEnd: `span ${gridSpan.value}`
  // top: `${props.item.top}px`,
  // left: props.item.left,
  // height: `${props.itemHeight}px`
}))
const itemRef = ref()
const emit = defineEmits(['height-change'])

const onPosterLoaded = () => {
  if (!posterImage.value) return
  // 1. 获取实际尺寸
  const renderedHeight = posterImage.value.clientHeight
  const renderedWidth = posterImage.value.clientWidth
  const height = (renderedHeight / renderedWidth) * 320
  if (!height) return
  // 3. 计算总行数
  const rowHeight = 1
  const GRID_GAP = 4
  gridSpan.value = Math.round((height + GRID_GAP) / (rowHeight + GRID_GAP))
  const offsetHeight = itemRef.value.offsetHeight
  console.log(offsetHeight)
  emit('height-change', offsetHeight)
  posterLoaded.value = true
}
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
  width: 320px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border-radius: 3px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
  position: relative;
  transform: translateY(20px);
  opacity: 0;
  animation: fadeInUp 0.5s forwards;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.3);
  }

  &.is-playing {
    box-shadow: 0 0 0 2px rgba(78, 205, 196, 0.5);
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
  padding-top: 177.78%; /* 16:9 比例 */
  background: var(--color-text-black);
  cursor: pointer;

  video {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.video-wrapper:hover .play-icon {
  opacity: 1;
}

.video-info {
  padding: 16px;

  h3 {
    font-size: 16px;
    margin-bottom: 8px;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
}

.video-meta {
  display: flex;
  justify-content: space-between;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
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

.video-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 15px 45px rgba(0, 0, 0, 0.5);
  background: rgba(255, 255, 255, 0.12);
}

.thumbnail-container {
  position: relative;
  overflow: hidden;
}

.video-thumbnail {
  width: 100%;
  display: block;
  height: auto;
  transition: transform 0.5s ease;
}

.video-card:hover .video-thumbnail {
  transform: scale(1.05);
}

.play-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 60px;
  height: 60px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.play-icon i {
  font-size: 24px;
  color: #e52e71;
}

.video-card:hover .play-icon {
  opacity: 1;
}

.video-info {
  position: absolute;
  bottom: 10px;
  left: 10px;
  padding: 4px 8px;
}

.video-title {
  font-size: 1.15rem;
  font-weight: 600;
  margin-bottom: 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 3.4em;
}

.video-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.7);
  margin-top: 15px;
}

.video-stats {
  display: flex;
  gap: 15px;
}

.category-tag {
  display: inline-block;
  background: var(--color-button-background-transparent);
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
  margin-right: 8px;
  margin-bottom: 8px;
  transition: all 0.2s;
}

.category-tag:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
}

.duration-badge {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background: rgba(0, 0, 0, 0.7);
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.85rem;
}
</style>
