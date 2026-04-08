<template>
  <div class="video-canvas">
    <!-- 视频/图片预览 -->
    <video
      ref="videoElement"
      v-if="shot?.showType === 'video'"
      :src="shot?.video?.url"
      class="preview-video"
      @loadedmetadata="onVideoLoadedMetadata"
    ></video>
    <img
      v-else-if="shot?.showType === 'image'"
      :src="shot?.image?.url"
      alt="shot-preview"
      class="preview-img"
    />
    <img v-else class="preview-img" />
    <!-- 字幕 -->
    <div class="subtitle" v-if="showSubtitle">{{ shot?.subtitle }}</div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
const props = defineProps({
  shot: {
    type: Object,
    required: true
  },
  start: {
    type: Number,
    default: 0
  },
  isPlaying: {
    type: Boolean,
    default: false
  },
  videoSrc: {
    type: String,
    required: true
  }
})

const videoElement = ref(null)
const isPlaying = ref(false)
// 监听进度变化
watch(
  () => props.start,
  newProgress => {
    if (videoElement.value) {
      playVideoFromTime(newProgress)
    }
  },
  { immediate: true }
)

watch(
  () => props.isPlaying,
  isPlaying => {
    if (videoElement.value) {
      if (isPlaying) {
        videoElement.value.play()
      } else {
        videoElement.value.pause()
      }
    }
  },
  { immediate: true }
)

// 从指定时间播放视频
const playVideoFromTime = time => {
  if (videoElement.value) {
    // 如果状态是播放状态没变成false，则currentTime设置无效
    /**
     * 播放状态：
     * 1. 默认isPlaying为false,如果先点了播放，则后续没点暂停，只是第一次设置currentTime
     * 2.如果先点了时间轴，这时候isPlaying为false,播放状态也是false,也要设置currentTime
     */
    if (!isPlaying.value && props.isPlaying) {
      videoElement.value.currentTime = time
    } else if (time && !isPlaying.value && !props.isPlaying) {
      videoElement.value.currentTime = time
    } else if (time && isPlaying.value && !props.isPlaying) {
      videoElement.value.currentTime = time
    }
    isPlaying.value = props.isPlaying
    if (props.isPlaying) videoElement.value.play()
  }
}

// 视频元数据加载完成
const onVideoLoadedMetadata = event => {
  playVideoFromTime(props.start)
}
</script>

<style scoped>
.video-canvas {
  height: 360px;
  object-fit: cover;
  position: relative;
  overflow: hidden;
  display: flex;
  justify-content: center;
}

.subtitle {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  color: #fff;
  font-size: 16px;
  background: rgba(0, 0, 0, 0.5);
  padding: 4px 12px;
  border-radius: 4px;
}
</style>
