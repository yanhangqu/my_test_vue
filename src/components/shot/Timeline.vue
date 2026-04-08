<script setup lang="ts">
import { ref, computed, onUnmounted, watch, nextTick } from 'vue'
import draggable from 'vuedraggable'
import { Shot } from './VideoCanvas.vue' // 复用类型
import BackgroundMusicModal from './BackgroundMusicModal.vue'
import VoiceModal from './VoiceModal.vue'
import SvgIcon from '../SvgIcon.vue'
import VideoTrimModal from './VideoTrimModal.vue'
import { cutVideo } from '@/api/movie'
import { ElMessage } from 'element-plus'

const props = defineProps<{
  shots: Shot[]
  totalDuration: string // 示例："01:35"
  minShotDuration?: number // Minimum shot duration in seconds (default: 5)
  baseShotWidth?: number // Base width for each shot item (default: 120px)
  secondsPerThumbnail?: number
  audioDTO: {}
  sceneId: string
  shotIndexParent: number
}>()

const showTrim = ref(false)
const videoUrl = ref('')
const videoId = ref('')
const initialStart = ref(0)
const initialEnd = ref(5)
const videoDuration = ref(5)
const openVideoTrimModal = (video: any) => {
  let url = video?.url
  showTrim.value = true
  videoUrl.value = url
  videoId.value = video?.id
  initialStart.value = video.start
  initialEnd.value = video.end
  videoDuration.value = video.duration
}
const handleApply = async (timeParams: any) => {
  const params = { start: timeParams.startTime, end: timeParams.endTime, mediaId: videoId.value }
  await cutVideo(params)
  ElMessage.success('剪辑成功')
  showTrim.value = false
  emit('cut-video')
}
const emit = defineEmits<{
  (e: 'seek', progress: number): void
  (e: 'changeShot', index: number): void
  (e: 'update:collapsed', collapsed: boolean): void
  (e: 'addShot', index: number): void
  (e: 'removeShot', index: number): void
  (e: 'sortShot', shots: any): void
  (e: 'backgroundMusic', shots: any): void
  (e: 'delete-bg-music', shots: any): void
  (e: 'cut-video'): void
}>()

// Local copy of shots for v-model binding
const localShots = ref<Shot[]>([...props.shots])

watch(
  () => props.sceneId,
  (newSceneId, oldSceneId) => {
    if (newSceneId !== oldSceneId) currentTime.value = 0
  }
)
watch(
  () => props.shots,
  newShots => {
    currentShotIndex.value = 0
    localShots.value = [...newShots]
  },
  { deep: true }
)

// 监听 audioDTO 的变化
watch(
  () => props.audioDTO,
  newAudioDTO => {
    // 如果正在播放且音频资源发生变化，重新加载音频
    if (isPlaying.value) {
      if (newAudioDTO?.bgMusic?.url) {
        if (!backgroundAudio.value || !(backgroundAudio.value instanceof HTMLAudioElement)) {
          backgroundAudio.value = new Audio(newAudioDTO.bgMusic.url)
          backgroundAudio.value.loop = true
        } else {
          backgroundAudio.value.src = newAudioDTO.bgMusic.url
        }
        backgroundAudio.value.currentTime = currentTime.value
        backgroundAudio.value.volume = localStorage.getItem('backgroundMusicVolume') / 100
        backgroundAudio.value.play().catch(e => console.error('Background audio play error:', e))
      } else if (backgroundAudio.value && backgroundAudio.value instanceof HTMLAudioElement) {
        backgroundAudio.value.pause()
        backgroundAudio.value = null
      }

      if (newAudioDTO?.narration?.url) {
        if (!narrationAudio.value || !(narrationAudio.value instanceof HTMLAudioElement)) {
          narrationAudio.value = new Audio(newAudioDTO.narration.url)
        } else {
          narrationAudio.value.src = newAudioDTO.narration.url
        }
        narrationAudio.value.currentTime = currentTime.value
        narrationAudio.value.volume = localStorage.getItem('voiceVolume') / 100
        narrationAudio.value.play().catch(e => console.error('Narration audio play error:', e))
      } else if (narrationAudio.value && narrationAudio.value instanceof HTMLAudioElement) {
        narrationAudio.value.pause()
        narrationAudio.value = null
      }
    }
  },
  { deep: true }
)

// 折叠状态
const isTimelineCollapsed = ref(false)

const currentShotIndex = ref(0)
watch(
  () => props.shotIndexParent,
  () => {
    currentShotIndex.value = props.shotIndexParent
  }
)
const showSubtitle = ref(true)
// 修改 currentTime 为数字类型，表示总秒数（可以是小数）
const currentTime = ref(0)
const minShotDuration = computed(() => props.minShotDuration || 5)
const baseShotWidth = computed(() => props.baseShotWidth || 120)

// 格式化显示时间（mm:ss格式）
const formatTimeDisplay = computed(() => {
  const minutes = Math.floor(currentTime.value / 60)
  const seconds = Math.floor(currentTime.value % 60)
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
})

// 切换时间轴折叠状态
const toggleTimeline = () => {
  isTimelineCollapsed.value = !isTimelineCollapsed.value
  emit('update:collapsed', isTimelineCollapsed.value)
}

// Calculate total timeline duration based on shots and min duration
const timelineDuration = computed(() => props.shots.length * minShotDuration.value)

const scaleLines = computed(() => Array.from({ length: props.totalDuration + 1 }, (_, i) => i))

const progressWidth = computed(() => {
  const totalSeconds = props.totalDuration
  if (totalSeconds === 0) return '0%'
  return `${currentTime.value * 70}px`
})

const addShot = shotIndex => {
  emit('addShot', shotIndex)
}
const removeShot = shotId => {
  emit('removeShot', shotId)
}
const handleShotClick = (index: number, shot: any) => {
  currentShotIndex.value = index
  emit('changeShot', index)
  // 更新时间显示为点击的分镜对应的时间（精确到分镜开始时间）
  currentTime.value = 0
  const timeInSeconds = props.shots.forEach((shot, i) => {
    if (i < index) {
      currentTime.value += shot.duration
    } else if (i === index) {
      return currentTime.value
    }
  })

  // 发送 seek 事件
  const totalSeconds = props.totalDuration
  const progress = timeInSeconds / totalSeconds
  emit('seek', false, index)
}

// 修改 handleScaleLineClick 方法，在点击后也滚动
const handleScaleLineClick = (e: MouseEvent) => {
  console.log('handleScaleLineClick')
  const track = e.currentTarget as HTMLElement
  const rect = track.getBoundingClientRect()

  // 计算点击位置相对于容器左侧的像素距离
  const clickPositionX = e.clientX - rect.left

  // 每个格子70px代表1秒
  const pixelsPerSecond = 70

  // 计算点击位置对应的秒数
  const timeInSeconds = clickPositionX / pixelsPerSecond

  // 确保时间不超过总时长
  const totalSeconds = props.totalDuration
  const clampedTime = Math.min(timeInSeconds, totalSeconds)

  // 更新当前时间
  currentTime.value = clampedTime

  // 计算对应的进度比例
  const position = clampedTime / totalSeconds

  // 更新当前分镜索引（根据每个分镜的实际持续时间计算）
  let accumulatedTime = 0
  let shotIndex = 0
  let progressInCurrentShot = 0

  for (let i = 0; i < props.shots.length; i++) {
    const shotDuration = props.shots[i].duration || minShotDuration.value
    if (clampedTime < accumulatedTime + shotDuration) {
      shotIndex = i
      progressInCurrentShot = clampedTime - accumulatedTime
      break
    }
    accumulatedTime += shotDuration
  }
  // 确保分镜索引不超过数组长度
  currentShotIndex.value = Math.min(shotIndex, props.shots.length - 1)

  console.log(currentShotIndex.value)

  // 发送 seek 事件
  emit('seek', false, currentShotIndex.value, progressInCurrentShot)

  // 点击后滚动到当前位置
  nextTick(() => {
    scrollToCurrentTime()
  })
}

// Format time for scale labels
const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toFixed(0).padStart(2, '0')}`
}

const parseTimeToSeconds = (timeString: string): number => {
  const [minutes, seconds] = timeString.split(':').map(Number)
  return (minutes || 0) * 60 + (seconds || 0)
}

const getThumbnailCount = (duration: number) => {
  // 5s显示2个
  return Math.max(1, Math.ceil((3 * duration) / 5))
}

// Calculate shot style based on duration
const getShotStyle = (index: number, shot: any) => {
  const duration = shot.duration
  const left = ((index * minShotDuration.value) / timelineDuration.value) * 100
  const width = duration * 70
  return {
    left: `${left}%`,
    width: `${width}px`
  }
}

const isPlaying = ref(false)
const playbackInterval = ref<number | null>(null)
// 使用更小的时间间隔（例如100ms）来实现平滑播放
const playbackIntervalMs = 100
// 每次更新的时间增量（0.1秒）
const timeIncrement = playbackIntervalMs / 1000

const togglePlayback = () => {
  if (isPlaying.value) {
    pausePlayback()
  } else {
    startPlayback()
  }
}

// 在 script setup 部先添加这些引用
const timelineContentRef = ref<HTMLElement | null>(null)
const scaleLinesRef = ref<HTMLElement | null>(null)

// 添加滚动到当前位置的方法
const scrollToCurrentTime = () => {
  if (!timelineContentRef.value || !scaleLinesRef.value) return

  const timelineContent = timelineContentRef.value
  const scaleLines = scaleLinesRef.value

  // 计算当前时间对应的像素位置 (70px = 1秒)
  const pixelsPerSecond = 70
  const currentPosition = currentTime.value * pixelsPerSecond

  // 获取容器宽度
  const containerWidth = timelineContent.clientWidth
  const timelineWidth = scaleLines.scrollWidth
  let scrollPosition = currentPosition - containerWidth / 2
  scrollPosition = Math.max(0, Math.min(scrollPosition, timelineWidth - containerWidth))
  timelineContent.scrollLeft = scrollPosition
}

// 添加音频播放相关的引用
const backgroundAudio = ref<HTMLAudioElement | null>(null)
const narrationAudio = ref<HTMLAudioElement | null>(null)

// 添加引用
const animationFrameId = ref<number | null>(null)
const lastTimeUpdate = ref<number>(0)

// 修改 startPlayback 方法
const startPlayback = () => {
  isPlaying.value = true

  // Clear any existing animation frame
  if (animationFrameId.value) {
    cancelAnimationFrame(animationFrameId.value)
  }

  // 开始播放背景音乐和画外音（如果存在）
  if (props.audioDTO?.bgMusic?.url) {
    if (!backgroundAudio.value || !(backgroundAudio.value instanceof HTMLAudioElement)) {
      backgroundAudio.value = new Audio(props.audioDTO.bgMusic.url)
      backgroundAudio.value.loop = true
    } else {
      backgroundAudio.value.src = props.audioDTO.bgMusic.url
    }
    backgroundAudio.value.currentTime = currentTime.value
    backgroundAudio.value.volume = props.audioDTO.bgMusic.volume / 100
    backgroundAudio.value.play().catch(e => console.error('Background audio play error:', e))

    // 监听音频时间更新事件
    backgroundAudio.value.addEventListener('timeupdate', handleAudioTimeUpdate)
  } else if (backgroundAudio.value) {
    backgroundAudio.value.pause()
    backgroundAudio.value = null
  }

  if (props.audioDTO?.narration?.url) {
    if (!narrationAudio.value || !(narrationAudio.value instanceof HTMLAudioElement)) {
      narrationAudio.value = new Audio(props.audioDTO.narration.url)
    } else {
      narrationAudio.value.src = props.audioDTO.narration.url
    }
    narrationAudio.value.currentTime = currentTime.value
    narrationAudio.value.volume = (props.audioDTO.narration.volume || 43) / 100
    narrationAudio.value.play().catch(e => console.error('Narration audio play error:', e))

    // 监听音频时间更新事件
    narrationAudio.value.addEventListener('timeupdate', handleAudioTimeUpdate)
  } else if (narrationAudio.value) {
    narrationAudio.value.pause()
    narrationAudio.value = null
  }

  // 使用 requestAnimationFrame 进行动画循环
  lastTimeUpdate.value = performance.now()
  animatePlayback()
}

// 处理音频时间更新
const handleAudioTimeUpdate = () => {
  // 使用音频的实际播放时间来更新 currentTime
  if (backgroundAudio.value?.src) {
    currentTime.value = backgroundAudio.value.currentTime
  } else if (narrationAudio.value?.src) {
    currentTime.value = narrationAudio.value.currentTime
  }

  updateShotIndexAndEmit()
  scrollToCurrentTime()
}

// 动画循环函数
const animatePlayback = () => {
  // 如果没有音频，则使用基于时间的更新
  const now = performance.now()
  const deltaTime = (now - lastTimeUpdate.value) / 1000 // 转换为秒
  lastTimeUpdate.value = now

  currentTime.value += deltaTime

  updateShotIndexAndEmit()
  scrollToCurrentTime()

  // 检查是否到达结束时间
  if (currentTime.value >= props.totalDuration) {
    currentTime.value = props.totalDuration
    scrollToCurrentTime()
    pausePlayback()
    return
  }

  animationFrameId.value = requestAnimationFrame(animatePlayback)
}

// 更新分镜索引并发送事件
const updateShotIndexAndEmit = () => {
  // 更新当前分镜索引（根据每个分镜的实际持续时间计算）
  let accumulatedTime = 0
  let shotIndex = 0
  let progressInCurrentShot = 0

  for (let i = 0; i < props.shots.length; i++) {
    const shotDuration = props.shots[i].duration || minShotDuration.value
    if (currentTime.value < accumulatedTime + shotDuration) {
      shotIndex = i
      progressInCurrentShot = currentTime.value - accumulatedTime
      break
    } else if (i === props.shots.length - 1) {
      shotIndex = i
      progressInCurrentShot = shotDuration
    }
    accumulatedTime += shotDuration
  }

  // 确保分镜索引不超过数组长度
  currentShotIndex.value = Math.min(shotIndex, props.shots.length - 1)

  // Emit seek event with position ratio and progress in current shot
  const timelineTotalSeconds = props.totalDuration
  const progress = currentTime.value / timelineTotalSeconds

  // Emit both the overall progress and the progress within current shot
  emit('seek', true, currentShotIndex.value, progressInCurrentShot)
  // 滚动到当前位置
  scrollToCurrentTime()
}

// 修改 pausePlayback 方法
const pausePlayback = () => {
  isPlaying.value = false

  // 取消动画帧
  if (animationFrameId.value) {
    cancelAnimationFrame(animationFrameId.value)
    animationFrameId.value = null
  }

  // 暂停音频播放
  if (backgroundAudio.value && backgroundAudio.value instanceof HTMLAudioElement) {
    backgroundAudio.value.pause()
    backgroundAudio.value.removeEventListener('timeupdate', handleAudioTimeUpdate)
  }
  if (narrationAudio.value && narrationAudio.value instanceof HTMLAudioElement) {
    narrationAudio.value.pause()
    narrationAudio.value.removeEventListener('timeupdate', handleAudioTimeUpdate)
  }

  emit('seek', false, currentShotIndex.value)
}

// 在 onUnmounted 中清理资源
onUnmounted(() => {
  // 取消动画帧
  if (animationFrameId.value) {
    cancelAnimationFrame(animationFrameId.value)
  }

  // 清理音频资源
  if (backgroundAudio.value && backgroundAudio.value instanceof HTMLAudioElement) {
    backgroundAudio.value.pause()
    backgroundAudio.value.removeEventListener('timeupdate', handleAudioTimeUpdate)
    backgroundAudio.value = null
  }
  if (narrationAudio.value && narrationAudio.value instanceof HTMLAudioElement) {
    narrationAudio.value.pause()
    narrationAudio.value.removeEventListener('timeupdate', handleAudioTimeUpdate)
    narrationAudio.value = null
  }
})

const handleDragEnd = (e: DragEvent) => {
  nextTick(() => {
    emit('sortShot', localShots.value)
  })
}
const bgModalVisible = ref(false)
const openBgModal = () => {
  bgModalVisible.value = true
}
const closeBgModal = () => {
  bgModalVisible.value = false
}
const voiceModalVisible = ref(false)
const openVoiceModal = () => {
  voiceModalVisible.value = true
}
const closeVoiceModal = () => {
  voiceModalVisible.value = false
}
const onSelectBackgroundMusic = track => {
  emit('update:backgroundMusic', track)
  closeBgModal()
}

const deleteBgMusic = type => {
  emit('delete-bg-music', type)
}

const onSelectVoice = track => {
  emit('update:voice', track)
  closeVoiceModal()
}
const handleWheel = event => {
  const container = timelineContentRef.value
  if (container) {
    const scrollSpeed = 2
    // 计算新的滚动位置
    const newScrollLeft = container.scrollLeft + event.deltaY * scrollSpeed
    // 平滑滚动到新位置
    container.scrollTo({
      left: newScrollLeft,
      behavior: 'smooth'
    })
  }
}
</script>

<template>
  <div class="timeline-container">
    <!-- <el-button
      circle
      :icon="isTimelineCollapsed ? 'ArrowUp' : 'ArrowDown'"
      @click="toggleTimeline"
      class="collapse-btn"
    /> -->
    <div class="timeline-header">
      <!-- <div class="header-left">
        <el-switch v-model="showSubtitle" active-text="显示字幕" inactive-text="隐藏字幕" />
      </div> -->
      <div class="time-controls">
        <SvgIcon name="aimovie-pause" size="30" v-if="isPlaying" @click.stop="togglePlayback" />
        <SvgIcon name="aimovie-play" size="30" v-if="!isPlaying" @click.stop="togglePlayback" />
        <!-- 使用格式化后的时间显示 -->
        <div class="time-display">{{ formatTimeDisplay }} / {{ formatTime(totalDuration) }}</div>
      </div>
    </div>

    <div
      v-show="!isTimelineCollapsed"
      class="timeline-content"
      ref="timelineContentRef"
      @wheel.prevent="handleWheel"
    >
      <div class="timeline-wrapper">
        <!-- Scale lines -->
        <div
          class="scale-lines"
          @click="handleScaleLineClick"
          :style="{ width: `${(scaleLines.length - 1) * 70}px` }"
          ref="scaleLinesRef"
        >
          <div
            v-for="(_, index) in scaleLines"
            :key="index"
            class="scale-line"
            :class="{ major: index % 5 === 0 }"
            :style="{ left: `${index * 70}px` }"
          >
            <span v-if="index % 5 === 0" class="scale-label">
              {{ formatTime(index) }}
            </span>
          </div>
        </div>
        <div class="scale-pointer" :style="{ left: progressWidth }"></div>
      </div>

      <!-- Updated shot list with fixed width items -->
      <draggable v-model="localShots" class="shot-list" item-key="id" @end="handleDragEnd">
        <template #item="{ element: shot, index }">
          <div class="shot-item-wrapper" :class="{ active: currentShotIndex === index }">
            <div
              class="shot-item"
              :class="{ active: currentShotIndex === index }"
              :style="getShotStyle(index, shot)"
              @click="handleShotClick(index, shot)"
            >
              <div class="shot-info">
                <span>分镜{{ index + 1 }}</span>
                <div class="handle-btn-box">
                  <el-icon
                    class="cut-btn"
                    v-if="shot?.showType === 'video' && shot?.video?.status === 2"
                    @click="openVideoTrimModal(shot?.video)"
                  >
                    <Scissor />
                  </el-icon>
                  <el-icon class="delete-btn" @click.stop="removeShot(shot.id)">
                    <Delete />
                  </el-icon>
                </div>
              </div>
              <div class="shot-thumbnails">
                <!-- <video
                  v-if="shot?.showType === 'video'"
                  v-for="i in getThumbnailCount(shot.duration)"
                  :src="shot?.video?.url"
                  class="preview-video shot-thumb"
                  :class="'shot-thumb' + getThumbnailCount(shot.duration)"
                ></video> -->
                <img
                  v-if="shot?.showType === 'video' && shot.video.status !== 1"
                  v-for="i in getThumbnailCount(shot.duration)"
                  :key="'video' + i"
                  :src="shot?.video.cover"
                  class="shot-thumb"
                  :class="'shot-thumb' + getThumbnailCount(shot.duration)"
                />
                <div
                  v-else-if="shot?.showType === 'video' && shot?.video.status === 1"
                  :style="{ height: '73px', 'line-height': '73px' }"
                >
                  <span>生成中</span>
                </div>
                <img
                  v-else-if="shot?.showType === 'image' && shot?.image?.url"
                  v-for="i in getThumbnailCount(shot.duration)"
                  :key="'image' + i"
                  :src="shot?.image?.url"
                  class="shot-thumb"
                  :class="'shot-thumb' + getThumbnailCount(shot.duration)"
                />
                <img
                  v-else
                  v-for="i in getThumbnailCount(shot.duration)"
                  class="shot-thumb"
                  :class="'shot-thumb' + getThumbnailCount(shot.duration)"
                />
              </div>
            </div>
            <button class="add-btn" @click="addShot(index)">+</button>
          </div>
        </template>
      </draggable>

      <!-- todo 背景音乐和画外音 -->
      <div
        class="bg-music"
        @click="openBgModal"
        :style="{ width: `${(scaleLines.length - 1) * 70}px` }"
      >
        <SvgIcon name="aimovie-voice" />添加音乐
        <el-icon @click.stop="deleteBgMusic('bgMusic')"><Delete /></el-icon>
        {{ audioDTO?.bgMusic?.name }}
      </div>
      <div
        class="bg-music bg-voice"
        @click="openVoiceModal"
        :style="{ width: `${(scaleLines.length - 1) * 70}px` }"
      >
        <SvgIcon name="aimovie-voice" />添加画外音
        <el-icon @click.stop="deleteBgMusic('narration')"><Delete /></el-icon>
        {{ audioDTO?.narration?.name }}
      </div>
    </div>
    <!-- 弹窗组件 -->
    <BackgroundMusicModal
      :visible="bgModalVisible"
      :audioDTO="audioDTO?.bgMusic"
      @close="closeBgModal"
      @select="onSelectBackgroundMusic"
    />
    <VoiceModal
      :audioDTO="audioDTO?.narration"
      :visible="voiceModalVisible"
      @close="closeVoiceModal"
      @select="onSelectVoice"
    />
    <!-- 弹出裁剪组件 -->
    <VideoTrimModal
      v-if="showTrim"
      :video-src="videoUrl"
      :initialStart="initialStart"
      :initialEnd="initialEnd"
      :videoDurations="videoDuration"
      @close="showTrim = false"
      @apply="handleApply"
    />
  </div>
  <audio ref="backgroundAudio" style="display: none"></audio>
  <audio ref="narrationAudio" style="display: none"></audio>
</template>

<style scoped>
.timeline-container {
  background: #181c24;
  border-radius: 8px;
  position: relative;
  /* padding-top: 24px; */
}
.timeline-header {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 8px;
  position: relative;
  height: 30px;
}
.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}
.collapse-btn {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  position: absolute;
  top: 0px;
  left: 50%;
  transform: translate(-50%, -10px);
}
.collapse-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}
.time-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  svg {
    cursor: pointer;
  }
}
.time-display {
  font-size: 14px;
  color: var(--color-text-title);
}
.timeline-content {
  overflow-x: auto;
  width: 100%;
  height: 237px;
  background: #181c24;
  &::-webkit-scrollbar {
    height: 8px;
  }
  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.2);
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
    border: none;
  }
}
.timeline-wrapper {
  position: relative;
  margin-bottom: 20px;
  min-width: 100%;
}
.scale-lines {
  min-width: 100%;
  position: relative;
  height: 25px;
  margin-bottom: 4px;
  cursor: pointer;
  background: #293140;
}
.scale-line {
  position: absolute;
  top: 0;
  width: 1px;
  height: 5px;
  background-color: #909399;
}
.scale-line.major {
  height: 10px;
}
.scale-label {
  position: absolute;
  top: 10px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  color: #909399;
  white-space: nowrap;
}
.scale-pointer {
  cursor: move;
  position: absolute;
  top: -4px;
  width: 2px;
  height: 237px;
  background-color: var(--color-button-background-linear-green1);
  transform: translateX(-1px);
  z-index: 999;
  transition: left 0.1s linear; /* 添加平滑过渡效果 */
}
.scale-pointer::before {
  content: '';
  position: absolute;
  top: 3px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 8px solid transparent;
  border-right: 8px solid transparent;
  border-bottom: 12px solid var(--color-button-background-linear-green1);
}
.shot-list {
  display: flex;
  /* gap: 8px; */
  padding-bottom: 10px;
  height: 126px;
}
.shot-item__add {
  position: absolute;
  top: 50px;
  left: 0;
  cursor: pointer;
  z-index: 999;
}
.shot-item-wrapper {
  position: relative;
  display: inline-block;
}

.shot-item {
  width: 120px;
  background: #181c24;
  border: 1px solid var(--color-button-background-transparent);
  border-radius: 4px;
  padding: 8px;
  transition: all 0.2s;
  flex-shrink: 0;
}

.handle-btn-box {
  display: flex;
  gap: 10px;
}
.shot-item.active,
.shot-item:hover {
  border-color: var(--color-button-background-linear-green1);
}

.shot-item-wrapper:hover .add-btn {
  display: block;
}

.shot-item:hover .delete-btn {
  display: block;
}

.shot-item:hover .cut-btn {
  display: block;
}

.add-btn {
  position: absolute;
  top: 50%;
  left: -10px;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--color-button-background-linear-green1);
  color: white;
  border: none;
  cursor: pointer;
  display: none;
  font-size: 16px;
  line-height: 1;
  z-index: 10;
}

.delete-btn {
  display: none;
  cursor: pointer;
  color: var(--color-text-title);
}

.cut-btn {
  display: none;
  cursor: pointer;
  color: var(--color-text-title);
}

.shot-info:hover .delete-btn {
  display: block;
}

.shot-thumbnails {
  display: flex;
  /* justify-content: center; */
  gap: 2px;
  flex-wrap: nowrap;
  overflow: hidden;
}

.shot-thumbnails:hover {
  opacity: 0.5;
}

.shot-thumb {
  /* width: calc(50% - 1px); */
  width: 130px;
  height: 73px;
  object-fit: cover;
  border-radius: 2px;
  margin-bottom: 2px;
  background-image: url('@/assets/images/plot/default-shot.png');
}

/* .shot-thumb2 {
  width: calc(50% - 1px);
}

.shot-thumb4 {
  width: calc(25% - 2px);
} */

.shot-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: var(--color-text-title);
  padding-bottom: 4px;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .shot-item {
    width: 100px;
  }
}

.bg-music {
  min-width: 100%;
  width: auto;
  height: 30px;
  background: #02426a;
  border: 1px solid var(--color-text-black);
  cursor: pointer;
  color: var(--color-text-primary);
  padding-left: 14px;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  &:hover {
    opacity: 0.8;
  }
}
.bg-voice {
  background: #0a5c56;
}
</style>
