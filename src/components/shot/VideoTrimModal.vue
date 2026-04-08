<template>
  <div class="video-trim-modal">
    <!-- 模态框遮罩层 -->
    <div class="modal-overlay">
      <div class="modal-content" @click.stop>
        <!-- 标题栏 -->
        <div class="modal-header">
          <h3>裁剪视频</h3>
          <button class="close-btn" @click="$emit('close')">×</button>
        </div>

        <!-- 视频播放区域 -->
        <div class="video-container">
          <video
            ref="videoPlayer"
            :src="videoSrc"
            @loadedmetadata="onVideoLoaded"
            @timeupdate="onTimeUpdate"
            crossorigin="anonymous"
          ></video>
        </div>

        <!-- 时间轴 -->
        <div class="timeline-container">
          <div class="timeline" ref="timelineRef" @click="onTimelineClick">
            <!-- <div class="timeline-progress" :style="{ width: progressWidth + '%' }"></div> -->
            <!-- 视频帧缩略图 -->
            <div
              class="timeline-frame"
              :class="videoFrames.length - 1 === index ? 'last-timeline-frame' : ''"
              v-for="(frame, index) in videoFrames"
              :key="index"
              :style="{
                left: frame.position + '%',
                opacity: frame.loaded ? 1 : 0,
                transition: 'opacity 0.3s ease-in-out'
              }"
            >
              <img :src="frame.thumbnail" />
            </div>

            <div class="timeline-background"></div>

            <!-- 裁剪范围指示器 -->
            <div
              class="trim-range"
              :style="{
                width: `${rangeWidth}%`,
                left: `${startPosition}%`
              }"
              @mousedown="startDrag('range', $event)"
            >
              <div
                class="trim-handle start-handle"
                @mousedown.stop="startDrag('start', $event)"
              ></div>
              <div class="trim-handle end-handle" @mousedown.stop="startDrag('end', $event)"></div>
              <div class="trim-range-label">
                {{ formatTime(endTime - startTime) }}
              </div>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="modal-footer">
          <button class="reset-btn" @click="reset">重置修改</button>
          <button class="play-btn" @click="playSegment">播放选段</button>
          <button class="apply-btn" @click="applyChanges">应用修改</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, onBeforeUnmount } from 'vue'

// 定义 props
interface Props {
  videoSrc: string
  initialStart?: number
  initialEnd?: number
  videoDurations: number
}

const props = withDefaults(defineProps<Props>(), {
  initialStart: 0,
  initialEnd: 5,
  videoDurations: 5
})

// 定义 emits
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'apply', payload: { startTime: number; endTime: number }): void
}>()

// 响应式数据
const videoPlayer = ref<HTMLVideoElement | null>(null)
const timelineRef = ref<HTMLDivElement | null>(null)
const startTime = ref(props.initialStart)
const endTime = ref(props.initialEnd)
const videoDuration = ref(0)
const currentTime = ref(0)
const isDragging = ref(false)
const dragHandle = ref<'start' | 'end' | 'range' | null>(null)
const progressWidth = ref(0)
const videoFrames = ref<Array<{ position: number; thumbnail: string; loaded: boolean }>>([])
const isGeneratingFrames = ref(false)

// 计算属性
const startPosition = computed(() => {
  return (startTime.value / videoDuration.value) * 100
})

const rangeWidth = computed(() => {
  return ((endTime.value - startTime.value) / videoDuration.value) * 100
})

// 格式化时间 (秒转为 mm:ss)
const formatTime = (seconds: number): string => {
  return `${seconds.toFixed(2)}s`
}

// 视频加载完成事件
const onVideoLoaded = () => {
  if (videoPlayer.value) {
    videoDuration.value = Math.min(videoPlayer.value.duration, props.videoDurations)
    // 确保结束时间不超过视频总时长
    endTime.value = Math.min(props.initialEnd, videoDuration.value)
    startTime.value = Math.min(props.initialStart, endTime.value)

    // 生成视频帧缩略图
    generateVideoFramesSequentially()
  }
}

// 修改生成帧的函数，逐个更新显示
const generateVideoFramesSequentially = async () => {
  if (!props.videoSrc || isGeneratingFrames.value) return

  isGeneratingFrames.value = true
  const frameCount = 10
  const frames = []

  // 初始化帧数组
  for (let i = 0; i < frameCount; i++) {
    frames.push({
      position: 0,
      thumbnail: '',
      loaded: false
    })
  }

  videoFrames.value = [...frames]

  // 创建视频和canvas元素（同之前的实现）
  const hiddenVideo = document.createElement('video')
  hiddenVideo.style.display = 'none'
  hiddenVideo.muted = true
  hiddenVideo.playsInline = true
  hiddenVideo.crossOrigin = 'anonymous'
  document.body.appendChild(hiddenVideo)

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { willReadFrequently: true })

  canvas.width = 80
  canvas.height = 45

  try {
    hiddenVideo.src = props.videoSrc

    await new Promise((resolve, reject) => {
      hiddenVideo.addEventListener('loadedmetadata', resolve)
      hiddenVideo.addEventListener('error', reject)
    })

    // 逐个生成和显示帧
    for (let i = 0; i < frameCount; i++) {
      const time = (i / frameCount) * hiddenVideo.duration

      try {
        hiddenVideo.currentTime = time

        await new Promise((resolve, reject) => {
          hiddenVideo.addEventListener('seeked', resolve, { once: true })
          hiddenVideo.addEventListener('error', reject, { once: true })
        })

        ctx.drawImage(hiddenVideo, 0, 0, canvas.width, canvas.height)

        let dataURL = ''
        try {
          dataURL = canvas.toDataURL('image/jpeg', 1.0)
        } catch (canvasError) {
          dataURL = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='40' viewBox='0 0 60 40'%3E%3Crect width='60' height='40' fill='%23cccccc'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='12' fill='%23666666'%3E${i + 1}%3C/text%3E%3C/svg%3E`
        }

        // 更新对应帧的数据
        videoFrames.value[i] = {
          position: (time / hiddenVideo.duration) * 100,
          thumbnail: dataURL,
          loaded: true
        }

        // 触发重新渲染
        videoFrames.value = [...videoFrames.value]

        // 等待一小段时间再处理下一帧
        await new Promise(resolve => setTimeout(resolve, 50))
      } catch (error) {
        console.error('Error generating frame:', error)
        videoFrames.value[i] = {
          position: (time / hiddenVideo.duration) * 100,
          thumbnail: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='40' viewBox='0 0 60 40'%3E%3Crect width='60' height='40' fill='%23cccccc'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='12' fill='%23666666'%3E${i + 1}%3C/text%3E%3C/svg%3E`,
          loaded: true
        }
      }
    }
  } catch (error) {
    console.error('Error loading video:', error)
  } finally {
    isGeneratingFrames.value = false
    document.body.removeChild(hiddenVideo)
  }
}
// 生成视频帧缩略图
const generateVideoFrames = async () => {
  if (!props.videoSrc || isGeneratingFrames.value) return

  isGeneratingFrames.value = true
  const frameCount = 10 // 生成10个缩略图
  const frames = []

  // 创建一个隐藏的视频元素用于生成帧
  const hiddenVideo = document.createElement('video')
  hiddenVideo.style.display = 'none'
  hiddenVideo.muted = true
  hiddenVideo.playsInline = true
  hiddenVideo.crossOrigin = 'anonymous'
  document.body.appendChild(hiddenVideo)

  // 创建canvas用于提取帧
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    isGeneratingFrames.value = false
    document.body.removeChild(hiddenVideo)
    return
  }

  canvas.width = 60
  canvas.height = 40

  try {
    // 加载视频
    hiddenVideo.src = props.videoSrc

    // 等待视频加载完成
    await new Promise<void>((resolve, reject) => {
      const onLoadedMetadata = () => {
        hiddenVideo.removeEventListener('loadedmetadata', onLoadedMetadata)
        resolve()
      }

      const onError = () => {
        hiddenVideo.removeEventListener('loadedmetadata', onLoadedMetadata)
        hiddenVideo.removeEventListener('error', onError)
        reject(new Error('Failed to load video'))
      }

      hiddenVideo.addEventListener('loadedmetadata', onLoadedMetadata)
      hiddenVideo.addEventListener('error', onError)
    })

    // 提取帧
    for (let i = 0; i < frameCount; i++) {
      const time = (i / (frameCount - 1)) * hiddenVideo.duration

      try {
        // 跳转到指定时间
        hiddenVideo.currentTime = time

        // 等待视频跳转完成
        await new Promise<void>((resolve, reject) => {
          const onSeeked = () => {
            hiddenVideo.removeEventListener('seeked', onSeeked)
            hiddenVideo.removeEventListener('error', onError)
            resolve()
          }

          const onError = () => {
            hiddenVideo.removeEventListener('seeked', onSeeked)
            hiddenVideo.removeEventListener('error', onError)
            reject(new Error('Failed to seek video'))
          }

          hiddenVideo.addEventListener('seeked', onSeeked)
          hiddenVideo.addEventListener('error', onError)
        })

        // 绘制当前帧到canvas
        ctx.drawImage(hiddenVideo, 0, 0, canvas.width, canvas.height)

        // 获取图像数据
        const dataURL = canvas.toDataURL('image/jpeg', 0.8)

        frames.push({
          position: (time / hiddenVideo.duration) * 100,
          thumbnail: dataURL
        })
      } catch (error) {
        console.error('Error generating frame:', error)
        // 如果出错，使用默认图像
        frames.push({
          position: (time / hiddenVideo.duration) * 100,
          thumbnail: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='40' viewBox='0 0 60 40'%3E%3Crect width='60' height='40' fill='%23cccccc'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='12' fill='%23666666'%3E${i + 1}%3C/text%3E%3C/svg%3E`
        })
      }
    }

    // 更新帧数据
    videoFrames.value = frames
  } catch (error) {
    console.error('Error loading video:', error)
  } finally {
    // 清理资源
    isGeneratingFrames.value = false
    document.body.removeChild(hiddenVideo)
  }
}

// 视频时间更新事件
const onTimeUpdate = () => {
  if (videoPlayer.value) {
    currentTime.value = videoPlayer.value.currentTime
    progressWidth.value = (currentTime.value / videoDuration.value) * 100

    // 如果播放到选段结束时间，则暂停
    if (currentTime.value >= endTime.value) {
      videoPlayer.value.pause()
    }
  }
}

// 时间轴点击事件
const onTimelineClick = (event: MouseEvent) => {
  if (!timelineRef.value || isDragging.value) return

  const rect = timelineRef.value.getBoundingClientRect()
  const pos = (event.clientX - rect.left) / rect.width
  const time = pos * videoDuration.value

  // 设置视频播放位置
  if (videoPlayer.value) {
    videoPlayer.value.currentTime = time
  }
}

const dragStartX = ref(0)
const originalStartTime = ref(0)
const originalEndTime = ref(0)
// 开始拖拽
const startDrag = (handle: 'start' | 'end' | 'range', event: MouseEvent) => {
  event.preventDefault()
  isDragging.value = true
  dragHandle.value = handle

  // 如果是拖拽整个范围，记录初始鼠标位置和当前时间
  if (handle === 'range') {
    dragStartX.value = event.clientX
    originalStartTime.value = startTime.value
    originalEndTime.value = endTime.value
  }

  document.addEventListener('mousemove', onDrag)
  document.addEventListener('mouseup', stopDrag)
}

// 拖拽中
const onDrag = (event: MouseEvent) => {
  if (!isDragging.value || !timelineRef.value || !dragHandle.value) return

  const rect = timelineRef.value.getBoundingClientRect()
  const pos = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width))
  const time = pos * videoDuration.value

  if (dragHandle.value === 'start') {
    // 确保开始时间不晚于结束时间前0.1秒，且不小于0
    startTime.value = Math.max(0, Math.min(time, endTime.value - 0.1))
  } else if (dragHandle.value === 'end') {
    // 确保结束时间不早于开始时间后0.1秒，且不超过视频总时长
    endTime.value = Math.max(startTime.value + 0.1, Math.min(time, videoDuration.value))
  } else if (dragHandle.value === 'range') {
    // 拖拽整个范围
    const deltaX = event.clientX - dragStartX.value
    const deltaPos = deltaX / rect.width
    const deltaTime = deltaPos * videoDuration.value

    // 计算新的开始和结束时间
    let newStartTime = originalStartTime.value + deltaTime
    let newEndTime = originalEndTime.value + deltaTime

    // 边界检查
    if (newStartTime < 0) {
      newStartTime = 0
      newEndTime = originalEndTime.value - originalStartTime.value
    }

    if (newEndTime > videoDuration.value) {
      newEndTime = videoDuration.value
      newStartTime = videoDuration.value - (originalEndTime.value - originalStartTime.value)
    }

    // 确保范围有效
    if (newStartTime >= 0 && newEndTime <= videoDuration.value) {
      startTime.value = newStartTime
      endTime.value = newEndTime
    }
  }
}

// 停止拖拽
const stopDrag = () => {
  isDragging.value = false
  dragHandle.value = null

  document.removeEventListener('mousemove', onDrag)
  document.removeEventListener('mouseup', stopDrag)
}

// 重置
const reset = () => {
  startTime.value = props.initialStart
  endTime.value = Math.min(props.initialEnd, videoDuration.value)

  if (videoPlayer.value) {
    videoPlayer.value.currentTime = startTime.value
  }
}

// 播放选段
const playSegment = () => {
  if (videoPlayer.value) {
    videoPlayer.value.currentTime = startTime.value
    videoPlayer.value.play()
  }
}

// 应用修改
const applyChanges = () => {
  emit('apply', {
    startTime: startTime.value,
    endTime: endTime.value
  })
}

// 组件卸载前清理事件监听
onBeforeUnmount(() => {
  document.removeEventListener('mousemove', onDrag)
  document.removeEventListener('mouseup', stopDrag)
})

// 生命周期钩子
onMounted(() => {
  // 组件挂载时的初始化逻辑（如果需要）
})
</script>

<style scoped lang="scss">
.video-trim-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;

  .modal-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;

    .modal-content {
      background: #2b2f3a;
      border-radius: 8px;
      width: 80%;
      max-width: 800px;
      max-height: 90vh;
      overflow: hidden;

      .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 30px;

        .close-btn {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: white;
        }
      }

      .video-container {
        position: relative;
        width: 100%;
        height: 430px;
        padding: 0 30px;

        video {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .time-display {
          position: absolute;
          bottom: 10px;
          left: 50%;
          transform: translateX(-50%);
          color: white;
          background: rgba(0, 0, 0, 0.5);
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 14px;
        }
      }

      .timeline-container {
        padding: 10px 30px 0 30px;
        .timeline {
          position: relative;
          height: 80px;
          background: #000000;
          border-radius: 4px;
          overflow: hidden;
          // .timeline-progress {
          //   position: absolute;
          //   top: 0;
          //   left: 0;
          //   height: 100%;
          //   // background: var(--color-button-background-transparent);
          //   pointer-events: none;
          //   z-index: 1;
          // }

          .timeline-frame {
            position: absolute;
            top: 50%;
            transform: translateY(-50%);
            width: 80px;
            height: 45px;
            z-index: 2;
            img {
              width: 100%;
              height: 100%;
              object-fit: cover;
              border-radius: 2px;
            }
          }
          .last-timeline-frame {
            width: auto;
          }

          .timeline-background {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.1);
            pointer-events: none;
            z-index: 2;
          }

          .trim-range {
            position: absolute;
            // position: relative;
            top: 0;
            left: 0;
            height: 100%;
            border: 2px solid #24519af3;
            background: var(--color-button-background-transparent);
            cursor: move;
            z-index: 3;

            .trim-range-label {
              position: absolute;
              left: 50%;
              transform: translateX(-50%);
              background: #007bff;
              color: white;
              padding: 2px 6px;
              border-radius: 3px;
              font-size: 12px;
              white-space: nowrap;
              z-index: 4;
              color: white;
            }

            .trim-handle {
              position: absolute;
              width: 12px;
              height: 100%;
              background: #007bff;
              top: 0;
              cursor: ew-resize;
              border-radius: 0;
              z-index: 5;

              &.start-handle {
                left: -6px;
              }

              &.end-handle {
                right: -6px;
              }

              &:hover {
                background: #0056b3;
              }
            }
          }
        }

        .time-markers {
          display: flex;
          justify-content: space-between;
          margin-top: 5px;
          font-size: 12px;
          color: #666;
        }
      }

      .modal-footer {
        display: flex;
        justify-content: flex-end;
        gap: 16px;
        padding: 30px;

        .reset-btn,
        .play-btn,
        .apply-btn {
          padding: 8px 16px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }

        .reset-btn {
          background: #f8f9fa;
          color: #6c757d;
        }

        .play-btn {
          background: #28a745;
          color: white;
        }

        .apply-btn {
          background: #007bff;
          color: white;
        }
      }
    }
  }
}
</style>
