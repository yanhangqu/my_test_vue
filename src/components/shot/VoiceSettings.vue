<!-- src/components/voice/VoiceSettings.vue -->
<template>
  <div class="voice-settings">
    <div class="title">{{ curRole.name }} 配音设置：{{ voices[selectedVoice]?.name }}</div>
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
      <label>人物台词</label>
      <div class="textarea-container">
        <el-input
          type="textarea"
          rows="4"
          v-model="dialogue"
          placeholder="输入人物台词"
          maxlength="40"
          @input="handleDialogueChange"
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
          <div class="counter">{{ dialogue.length }}/40</div>
        </div>
      </div>
    </div>

    <div class="slider-group">
      <div class="slider-label">
        <span>配音语速</span>
        <span>{{ speedValue }}倍</span>
      </div>
      <el-slider v-model="speedValue" :min="0" :max="5" :step="0.1" @change="handleSpeedChange" />
    </div>

    <div class="slider-group">
      <div class="slider-label">
        <span>音量大小</span>
        <span>{{ volumeValue }}%</span>
      </div>
      <el-slider v-model="volumeValue" :min="0" :max="100" :step="1" @change="handleVolumeChange" />
    </div>

    <div class="button-group">
      <el-button type="primary" class="btn generate-btn" @click="generateVideo">
        生成视频 {{ Math.ceil(duration * count) }}星币
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  getGenderAndAgeEnum,
  getVoiceList,
  updateRole,
  getCharacterByShotId,
  generateMp3,
  getCoin
} from '@/api/movie'

import BaseSelect from '@/components/common/BaseSelect.vue'
import { useRoute } from 'vue-router'
const route = useRoute()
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

  // 根据分镜id获取角色id和音色id
  getCharacterByShotId({ shotId: props.shotId }).then(res => {
    const { info } = res
    curRole.value = { ...info }
  })

  getCoinCount()
})
const count = ref(0)
const getCoinCount = async () => {
  const { info } = await getCoin({ type: 7 })
  count.value = info
}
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
  updateRole(params)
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
// 试听功能
const playAudio = async () => {
  const params = {
    voiceModel: curRole.value.ttsId,
    volume: volumeValue.value,
    speechRate: parseFloat(speedValue.value),
    text: dialogue.value
  }
  const { info } = await generateMp3(params)
  audioUrl.value = info.url
  if (!audioUrl.value) return
  // 播放音频
  const audio = new Audio(audioUrl.value)
  audio.play()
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
  duration: {
    type: Number,
    default: 0
  },
  price: {
    type: Number,
    default: 10
  },
  shotId: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['generate-video', 'update-dialogue'])

// 数据绑定
const dialogue = ref('')
const speedValue = ref(1)
const volumeValue = ref(43)

// 输入处理
const handleDialogueChange = () => {
  emit('update-dialogue', dialogue.value)
}

const handleSpeedChange = value => {
  // 可以在这里添加语速变化的逻辑
}

const handleVolumeChange = value => {
  // 可以在这里添加音量变化的逻辑
}

const generateVideo = async () => {
  emit('generate-video', {
    filmId: route.query.id,
    shotId: props.shotId,
    voiceModel: curRole.value.ttsId,
    volume: volumeValue.value,
    speechRate: parseFloat(speedValue.value),
    text: dialogue.value
  })
}
</script>

<style scoped lang="scss">
.voice-settings {
  padding: 20px;
  border-radius: 8px;
  font-size: 20px;
}

.title {
  font-weight: bold;
  margin-bottom: 20px;
}

.voice-box {
}

.filter-options {
  display: flex;
  gap: 16px;
  .filter-group {
    flex: 1;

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
  max-height: 100px;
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
}

.slider-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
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
</style>
