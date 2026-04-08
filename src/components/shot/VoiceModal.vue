<!-- src/components/voice/VoiceSettings.vue -->
<template>
  <div class="bg-music-modal" v-if="visible">
    <div class="voice-settings">
      <div class="title">
        {{ curRole.name }} 音色选择&nbsp;&nbsp;&nbsp;{{ voices[selectedVoice]?.name
        }}<button class="close-btn" @click="closeModal">×</button>
      </div>
      <div class="voice-box">
        <!-- 筛选条件 -->
        <div class="filter-options">
          <BaseSelect
            class="filter-group"
            v-model:modelValue="selectedGender"
            :options="genderOptions"
            @change="onChangeGender"
          />
          <BaseSelect
            class="filter-group"
            v-model:modelValue="selectedAge"
            :options="ageOptions"
            @change="onChangeAge"
          />
        </div>

        <!-- 配音选项 -->
        <div class="voice-options">
          <div
            v-for="(voice, index) in voices"
            :key="index"
            class="voice-item"
            :class="{ active: selectedVoice === index }"
            @click.stop="selectVoice(index)"
          >
            <span>{{ voice.name }}</span>
          </div>
        </div>
      </div>
      <div class="input-group">
        <div class="textarea-container">
          <el-input
            type="textarea"
            rows="4"
            v-model="dialogue"
            placeholder="输入人物台词"
            maxlength="180"
            :style="{ minHeight: '100px' }"
          />

          <!-- 底部操作栏 -->
          <div class="textarea-footer">
            <el-button size="small" @click="playAudio" :disabled="!dialogue.trim()" class="btn">
              <el-icon><Headset /></el-icon>
              试听
            </el-button>
            <el-button size="small" @click="downloadAudio" :disabled="!dialogue.trim()" class="btn">
              <el-icon><Download /></el-icon>
              下载
            </el-button>
            <div class="counter">{{ dialogue.length }}/180</div>
          </div>
        </div>
      </div>

      <div class="role-card__content">
        <div class="role-card__voice">
          <div class="slider-group">
            <span>配音语速</span>
            <el-slider
              v-model="speedValue"
              :min="0"
              :max="5"
              :step="0.1"
              @change="handleSpeedChange"
            />
            <span>{{ speedValue }}倍</span>
          </div>

          <div class="slider-group">
            <span>音量大小</span>
            <el-slider
              v-model="volumeValue"
              :min="0"
              :max="100"
              :step="1"
              @change="handleVolumeChange"
            />
            <span>{{ volumeValue }}%</span>
          </div>
        </div>
        <div class="button-group">
          <el-button type="primary" class="btn generate-btn" @click="generateVideo">
            添加到视频
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { getGenderAndAgeEnum, getVoiceList, updateRole, generateMp3 } from '@/api/movie'
import BaseSelect from '@/components/common/BaseSelect.vue'
const selectedGender = ref('')
const selectedAge = ref('')
const selectedVoice = ref(null)
const genderOptions = ref([{ value: '', label: '全部性别' }])
const ageOptions = ref([{ value: '', label: '全部年龄' }])
const voices = ref([])
const audioUrl = ref('')
const curRole = ref({})
onMounted(() => {
  // 获取性别和年龄枚举值
  getGenderAndAgeEnum().then(res => {
    const { info } = res
    genderOptions.value = [
      ...genderOptions.value,
      ...info.genderOptions.map(item => ({
        value: item.genderCode,
        label: item.genderDesc
      }))
    ]
    ageOptions.value = [
      ...ageOptions.value,
      ...info.ageOptions.map(item => ({
        value: item.ageCode,
        label: item.ageDesc
      }))
    ]
    getRoleVoiceList()
  })
})
const getRoleVoiceList = () => {
  const params = {
    genderOptionCode: selectedGender.value,
    ageOptionCode: selectedAge.value
  }
  // 请求角色配音
  getVoiceList(params).then(res => {
    voices.value = res.info.voiceModels.map(item => ({
      name: item.voiceModelChName,
      id: item.voiceModelEnName,
      url: item.voiceUrl
    }))
    curRole.value.ttsId = props.audioDTO.id
    // 默认选择角色配音
    selectedVoice.value = voices.value.findIndex(item => item.id === curRole.value.ttsId)
  })
}
const selectVoice = index => {
  selectedVoice.value = index
  // 调用修改角色信息接口
  const params = {
    id: curRole.value.id,
    ttsId: voices.value[selectedVoice.value].id
  }
  curRole.value.ttsId = params.ttsId
}
const onChangeGender = event => {
  selectedGender.value = event
  getRoleVoiceList()
}
const onChangeAge = event => {
  selectedAge.value = event
  getRoleVoiceList()
}
const audio = ref(null)
// 试听功能
const playAudio = async () => {
  const params = {
    voiceModel: curRole.value.ttsId,
    volume: volumeValue.value,
    speechRate: parseFloat(speedValue.value),
    text: dialogue.value
  }
  if (curRole.value.ttsId === '' || !dialogue.value) return
  const { info } = await generateMp3(params)
  audioUrl.value = info.url
  if (!audioUrl.value) return
  // 播放音频
  audio.value = new Audio(audioUrl.value)
  audio.value.volume = volumeValue.value / 100
  audio.value.play()
}

// 下载功能
const downloadAudio = async () => {
  const params = {
    voiceModel: curRole.value.ttsId,
    volume: volumeValue.value,
    speechRate: parseFloat(speedValue.value),
    text: dialogue.value
  }
  const { info } = await generateMp3(params)
  audioUrl.value = info.url

  // 创建下载链接
  const link = document.createElement('a')
  link.href = audioUrl.value
  link.download = `voice-${Date.now()}.mp3`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
const props = defineProps({
  characterName: {
    type: String,
    default: '林宇'
  },
  voiceStyle: {
    type: String,
    default: '阳光男孩'
  },
  price: {
    type: Number,
    default: 10
  },
  shotId: {
    type: String,
    default: ''
  },
  visible: {
    type: Boolean,
    default: false
  },
  audioDTO: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['select', 'close'])

// 数据绑定
const dialogue = ref('')
const speedValue = ref(1)
const volumeValue = ref(43)

const handleSpeedChange = value => {
  // 可以在这里添加语速变化的逻辑
}

const handleVolumeChange = value => {
  volumeValue.value = value
  // 添加空值检查
  if (audio.value) {
    audio.value.volume = value / 100
  } else {
    console.warn('Audio element is not available')
  }
  localStorage.setItem('voiceVolume', value)
}

const generateVideo = async () => {
  const params = {
    voiceModel: voices.value[selectedVoice.value].id,
    text: dialogue.value,
    volume: volumeValue.value,
    speechRate: speedValue.value
  }
  emit('select', params)
}
watch(
  () => props.visible,
  async isVisible => {
    if (isVisible) {
      if (props.audioDTO?.volume) volumeValue.value = props.audioDTO?.volume
    } else {
      if (audio.value) audio.value.pause()
    }
  }
)
// 关闭模态框
const closeModal = () => {
  emit('close')
}
</script>

<style scoped lang="scss">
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
}
.voice-settings {
  border-radius: 8px;
  font-size: 20px;
}

.title {
  font-weight: bold;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  .close-btn {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: #ccc;
  }
}

.voice-box {
}

.filter-options {
  display: flex;
  gap: 16px;
  .base-select {
    width: auto;
  }
  .filter-group {
    select {
      width: 100%;
      padding: 10px;
      border-radius: 6px;
      border: 1px solid #333;
      background: var(--color-button-background-transparent);
      color: white;
      font-size: 14px;
    }
  }
}

.voice-options {
  margin-top: -12px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 24px;
  max-height: 110px;
  overflow: auto;

  .voice-item {
    display: flex;
    align-items: center;
    padding: 12px;
    background: var(--color-button-background-transparent);
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s;
    border: 1px solid #333;

    &.active {
      border-color: var(--color-text-title);
      background: rgba(0, 255, 204, 0.1);
    }

    &:hover {
      background: var(--color-button-background-transparent);
      border-color: var(--color-text-title);
    }

    .voice-play-button {
      width: 30px;
      height: 30px;
      background: var(--color-button-background-transparent);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 8px;
      cursor: pointer;

      .playing-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 2px;
        width: 16px;
        height: 16px;

        .bar {
          width: 3px;
          height: 100%;
          background: #00ffcc;
          animation: playing 1.2s ease-in-out infinite alternate;

          &:nth-child(1) {
            animation-delay: -0.8s;
          }

          &:nth-child(2) {
            animation-delay: -0.4s;
          }
        }
      }
    }

    span {
      font-size: 14px;
    }
  }
}

.input-group {
  margin-bottom: 20px;
}

.input-group label {
  display: block;
  margin-bottom: 8px;
}

.input-group textarea {
  width: 100%;
  height: 80px;
  padding: 12px;
  border-radius: 4px;
  resize: none;
}

.textarea-container {
  position: relative;
  border: 1px solid;
  border-radius: 4px;
  overflow: hidden;
  :deep(.el-textarea__inner) {
    background: none;
    border: none;
    resize: none;
    outline: none;
    box-shadow: none;
  }
}

.textarea-footer {
  display: flex;
  justify-content: right;
  align-items: center;
  padding: 8px 12px;
}
:deep(.el-button) {
  min-height: 40px !important;
  width: 120px !important;
  color: var(--color-text-title);
  background: var(--color-button-background-transparent);
  :deep(&.is-disabled) {
    color: lightgray;
  }
  :deep(&.is-disabled:hover) {
    background: rgba(255, 255, 255, 0.3);
  }
}
.counter {
  margin-left: 10px;
}

.slider-group {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  span {
    white-space: nowrap;
  }
  .el-slider {
    margin: 0;
  }
}

.button-group {
  text-align: center;
  .generate-btn {
    background: var(--color-button-background-linear-green1);
    color: var(--color-text-black);
    width: 300px !important;
    height: 60px;
    border-radius: 50px;
  }
}

.role-card__content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  .role-card__voice {
    width: 400px;
  }
}
</style>
