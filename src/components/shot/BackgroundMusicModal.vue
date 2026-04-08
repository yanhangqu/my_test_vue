<!-- BackgroundMusicModal.vue -->
<script setup lang="ts">
import { ref, watch, reactive, onMounted, onBeforeUnmount } from 'vue'
import { getMusicList, addMusic, deleteMusic } from '@/api/movie'
import { ElMessage, ElMessageBox } from 'element-plus'
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  audioDTO: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['close', 'select'])

type Track = {
  name: string
  url: string
  audio: HTMLAudioElement
  isPlaying: boolean
  progress: number
  currentTime: number
  duration: number
  sourceType: number
  musicId: number
}
// 音频轨道数据
let tracks = reactive([] as Track[])

// 音量控制
const volume = ref(43)
const audioContext = ref(null)

// 文件上传
const fileInput = ref(null)

// 关闭模态框
const closeModal = () => {
  emit('close')
}

// 触发文件上传
const triggerUpload = () => {
  fileInput.value?.click()
}

// 处理文件上传
const handleFileUpload = async event => {
  const file = event.target.files[0]
  if (!file) return

  // 请求上传接口
  const { info } = await addMusic({ file, musicType: 1 })
  tracks.unshift({
    ...info,
    currentTime: 0,
    progress: 0,
    duration: info.musicDuration,
    audio: new Audio(info.musicUrl)
  })
}
const selectedTrack = ref(null)

const chooseItem = async item => {
  selectedTrack.value = item
}
const deleteItem = async id => {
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
      const params = { deleteMusicIds: [id], musicType: 1 }
      const { info } = await deleteMusic(params)
      let trackIdx = null
      tracks.forEach((item, idx) => {
        if (item.musicId === info[0].musicId) {
          trackIdx = idx
        }
      })
      tracks.splice(trackIdx, 1)
      ElMessage.success('删除成功')
    } catch (error) {
      console.log(error)
    } finally {
    }
  })
}

// 切换播放状态
const togglePlay = index => {
  const track = tracks[index]
  if (track.isPlaying) {
    track.audio.pause()
    track.isPlaying = false
  } else {
    // 暂停其他正在播放的音频
    tracks.forEach(t => {
      if (t.isPlaying) {
        t.audio.pause()
        t.isPlaying = false
      }
    })
    track.audio.play()
    track.isPlaying = true
    startProgressUpdate(index)
  }
}

// 更新播放进度
const startProgressUpdate = index => {
  const track = tracks[index]
  const update = () => {
    if (track.isPlaying) {
      track.currentTime = track.audio.currentTime
      track.progress = (track.currentTime / track.duration) * 100
      if (track.currentTime >= track.duration) {
        track.isPlaying = false
        track.progress = 0
      }
    }
    requestAnimationFrame(update)
  }
  requestAnimationFrame(update)
}

// 更新进度条位置
const updateProgress = (index, event) => {
  const newValue = parseInt(event.target.value)
  const track = tracks[index]
  track.progress = newValue
  const time = (track.progress / 100) * track.duration
  track.currentTime = time
  if (track.audio) track.audio.currentTime = time
}

// 格式化时间显示
const formatTime = seconds => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`
}

const handleVolumeChange = value => {
  volume.value = value
  tracks.forEach(track => {
    if (track.audio) {
      track.audio.volume = value / 100
    }
  })
  localStorage.setItem('backgroundMusicVolume', value)
}

// 确认选择音频
const confirmSelection = () => {
  const params = {
    id: selectedTrack.value?.musicId,
    url: selectedTrack.value?.musicUrl,
    name: selectedTrack.value?.musicName,
    volume: volume.value
  }
  if (selectedTrack.value) {
    emit('select', params)
  }
  closeModal()
}
watch(
  () => props.visible,
  async isVisible => {
    // 初始化音频上下文
    if (isVisible) {
      if (props.audioDTO.volume) volume.value = props.audioDTO.volume
      tracks.length = 0
      // 获取音乐列表
      const { info } = await getMusicList({ sourceType: 1 })
      tracks.push(
        ...info.map(item => ({
          ...item,
          currentTime: 0,
          progress: 0,
          duration: item.musicDuration,
          audio: new Audio(item.musicUrl)
        }))
      )
      if (props.audioDTO.id) {
        selectedTrack.value = tracks.find(item => item.musicId === props.audioDTO.id)
      }
      audioContext.value = new (window.AudioContext || window.webkitAudioContext)()
    } else {
      tracks.forEach(track => {
        if (track.audio) {
          track.audio.pause()
        }
      })
    }
  }
)

// 清理资源
onBeforeUnmount(() => {
  tracks.forEach(track => {
    if (track.audio) {
      track.audio.pause()
    }
  })
})
</script>

<template>
  <div class="bg-music-modal" v-if="visible">
    <div class="modal-header">
      <span>选择背景音乐</span>
      <button class="close-btn" @click="closeModal">×</button>
    </div>
    <div class="upload-area" @click="triggerUpload">
      <span class="upload-text"
        ><SvgIcon name="aimovie-music" size="34" /><span>从本地上传</span></span
      >
    </div>
    <input
      ref="fileInput"
      type="file"
      accept="audio/*"
      @change="handleFileUpload"
      style="display: none"
    />
    <div class="music-list">
      <div
        v-for="(track, index) in tracks"
        :key="index"
        class="music-item"
        @click="chooseItem(track)"
        :class="{ 'is-actived': track === selectedTrack }"
      >
        <div class="music-name">
          {{ track.musicName }}
          <el-icon
            v-if="track.sourceType === 2"
            @click="deleteItem(track.musicId)"
            class="delete-icon"
            ><Delete
          /></el-icon>
        </div>
        <div class="music-controls">
          <button class="play-btn" @click="togglePlay(index)">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="currentColor"
              stroke="black"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polygon v-if="!tracks[index].isPlaying" points="5,3 19,12 5,21 5,3"></polygon>
              <template v-else>
                <rect x="6" y="6" width="1" height="12" rx="1" />
                <rect x="12" y="6" width="1" height="12" rx="1" />
              </template>
            </svg>
          </button>
          <input
            type="range"
            class="progress-bar"
            :value="track.progress"
            @input="updateProgress(index, $event)"
            min="0"
            max="100"
          />
          <span>{{ formatTime(track.currentTime) }}/{{ formatTime(track.musicDuration) }}</span>
        </div>
      </div>
    </div>

    <!-- 音量控制 -->
    <div class="slider-group">
      <div class="slider-label">
        <span>音量</span>
        <span>{{ volume }}%</span>
      </div>
      <el-slider v-model="volume" :min="0" :max="100" :step="1" @change="handleVolumeChange" />
    </div>

    <button class="select-btn" @click="confirmSelection">选择</button>
  </div>
</template>

<style lang="scss" scoped>
.bg-music-modal {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: #08121d;
  border-radius: 12px;
  width: 80%;
  max-width: 1000px;
  height: 570px;
  padding: 30px;
  z-index: 1000;
  color: white;
  font-family: sans-serif;
  color: var(--color-text-title);

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    span {
      font-size: 20px;
      font-weight: bold;
      background: linear-gradient(90deg, #2af598 0%, #009efd 100%);
      background-clip: text;
      color: transparent;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 24px;
      cursor: pointer;
      color: #ccc;
    }
  }

  .upload-area {
    border: 1px dashed var(--color-text-title);
    border-radius: 8px;
    height: 60px;
    text-align: center;
    margin-bottom: 20px;
    cursor: pointer;
    transition: background 0.3s;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
    background: #08121d;

    &:hover {
      background: rgba(0, 187, 255, 0.1);
    }

    .upload-text {
      display: flex;
      align-items: center;
      span {
        background: linear-gradient(90deg, #00dbde 0%, #fc00ff 100%);
        background-clip: text;
        color: transparent;
        font-size: 18px;
      }

      svg {
        margin-right: 10px;
      }
    }
  }

  .music-list {
    display: flex;
    gap: 16px;
    padding-bottom: 20px;
    flex-wrap: wrap;
    height: 240px;
    overflow: auto;

    .music-item {
      width: 300px;
      height: 108px;
      background: #293140;
      padding: 12px;
      transition: background 0.3s;
      border: 0.2px solid transparent;
      cursor: pointer;
      &:hover,
      &.is-actived {
        border: 0.2px solid #1aeef3;
      }

      .music-name {
        font-size: 16px;
        margin-bottom: 8px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        svg {
          cursor: pointer;
        }
        .delete-icon {
          display: none;
        }
      }
      &:hover {
        opacity: 0.8;
        .music-name {
          .delete-icon {
            display: block;
          }
        }
      }

      .music-controls {
        display: flex;
        align-items: center;
        gap: 8px;

        .play-btn {
          background: linear-gradient(90deg, #2af598 0%, #009efd 100%);
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.3s;

          &:hover {
            background: #0099cc;
          }
        }

        .progress-bar {
          flex: 1;
          height: 8px;
          background: #535b67;
          border-radius: 4px;
          outline: none;
          appearance: none;

          &::-webkit-slider-thumb {
            appearance: none;
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background: #ffffff;
            border: 1px solid #38f9d7;
            cursor: pointer;
          }
        }
      }
    }
  }

  .slider-group {
    width: 300px;
  }

  .select-btn {
    background: linear-gradient(90deg, #2af598 0%, #009efd 100%);
    border: none;
    padding: 12px 24px;
    border-radius: 24px;
    font-size: 16px;
    cursor: pointer;
    width: 160px;
    transition: background 0.3s;

    &:hover {
      opacity: 0.8;
    }
  }
}
</style>
