<template>
  <div class="voice-setting-modal" v-if="isVisible">
    <div class="modal-content">
      <div class="modal-header">
        <h3>角色配音设置</h3>
        <button class="close-btn" @click="closeModal">×</button>
      </div>

      <div class="modal-body">
        <!-- 角色头像选择 -->
        <div class="character-selection">
          <div
            v-for="(character, index) in characters"
            :key="index"
            class="character-item"
            :class="{ active: selectedCharacter === index }"
            @click.stop="selectCharacter(index)"
          >
            <img :src="character.avatar ?? defaultAvatar" alt="角色头像" />
            <span>{{ character.name }}</span>
          </div>
        </div>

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
            <div class="voice-play-button" @click.stop="playVoice(voice)">
              <svg
                v-if="!playingVoice || playingVoice.id !== voice.id"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M5 3L19 12L5 21V3Z" fill="white" />
              </svg>
              <div v-else class="playing-icon">
                <div class="bar"></div>
                <div class="bar"></div>
                <div class="bar"></div>
              </div>
            </div>
            <span>{{ voice.name }}</span>
          </div>
        </div>
      </div>

      <div class="modal-footer">
        <button class="cancel-btn" @click.stop="closeModal">取消</button>
        <button class="confirm-btn" @click.stop="confirmSelection">确认</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onUnmounted } from 'vue'
import { getRoleList, getGenderAndAgeEnum, getVoiceList, updateRole } from '@/api/movie'
import BaseSelect from '@/components/common/BaseSelect.vue'
import { ElMessage } from 'element-plus'
import defaultAvatar from '@/assets/images/default.png'
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  voiceRoleId: {
    type: Number,
    default: 0
  },
  filmId: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['update:visible'])

const isVisible = ref(props.visible)
const selectedCharacter = ref(0)
const selectedGender = ref('')
const selectedAge = ref('')
const selectedVoice = ref(null)
const playingVoice = ref(null)
const genderOptions = ref([{ value: '', label: '全部性别' }])
const ageOptions = ref([{ value: '', label: '全部年龄' }])
const characters = ref([])
const voices = ref([])
const audio = ref(null)

const selectCharacter = index => {
  selectedCharacter.value = index
  selectedVoice.value = voices.value.findIndex(
    item => item.id === characters.value[selectedCharacter.value].ttsId
  )
}
const selectVoice = index => {
  selectedVoice.value = index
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
    selectedVoice.value = voices.value.findIndex(
      item => item.id === characters.value[selectedCharacter.value].ttsId
    )
  })
}
const onChangeGender = event => {
  selectedGender.value = event
  getRoleVoiceList()
}
const onChangeAge = event => {
  selectedAge.value = event
  getRoleVoiceList()
}
const playVoice = voice => {
  // 如果正在播放同一个音频，停止播放
  if (playingVoice.value && playingVoice.value.id === voice.id) {
    stopVoice()
    return
  }

  // 停止当前播放的音频
  stopVoice()

  // 创建新的音频对象并播放
  audio.value = new Audio(voice.url)
  audio.value.play()
  playingVoice.value = voice

  // 监听音频播放结束事件
  audio.value.onended = () => {
    playingVoice.value = null
    audio.value = null
  }
}

const stopVoice = () => {
  if (audio.value) {
    audio.value.pause()
    audio.value = null
  }
  playingVoice.value = null
}

const closeModal = () => {
  // 关闭弹窗前停止音频播放
  stopVoice()
  isVisible.value = false
  emit('update:visible', false)
}

const confirmSelection = () => {
  const params = {
    id: characters.value[selectedCharacter.value].id,
    ttsId: voices.value[selectedVoice.value].id
  }
  updateRole(params)
  ElMessage.success('角色配音设置成功')
  closeModal()
}

watch(
  () => props.visible,
  newVal => {
    isVisible.value = newVal
    if (newVal) {
      // 重置选择状态
      selectedVoice.value = null
      playingVoice.value = null

      // 获取角色列表
      getRoleList({ id: props.filmId }).then(res => {
        characters.value = res.info.map(item => ({
          avatar: item.imageUrl,
          name: item.name,
          id: item.id,
          ttsId: item.ttsId
        }))
        // 默认选择传过来的角色
        selectedCharacter.value = characters.value.findIndex(item => item.id === props.voiceRoleId)
        getRoleVoiceList()
      })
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
      })
    }
  }
)

// 组件卸载时停止音频播放
onUnmounted(() => {
  stopVoice()
})
</script>

<style scoped lang="scss">
.voice-setting-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;

  .modal-content {
    background: #08121d;
    border-radius: 12px;
    width: 80%;
    max-width: 550px;
    padding: 24px;
    color: white;

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;

      h3 {
        font-size: 18px;
        font-weight: 600;
        background: linear-gradient(90deg, #2af598 0%, #009efd 100%);
        background-clip: text;
        color: transparent;
      }

      .close-btn {
        background: none;
        border: none;
        font-size: 24px;
        cursor: pointer;
        color: white;
        padding: 8px;
        border-radius: 50%;
        transition: all 0.2s;

        &:hover {
          background-color: rgba(255, 255, 255, 0.1);
        }
      }
    }

    .modal-body {
      .character-selection {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-bottom: 24px;
        max-height: 200px;
        overflow: auto;

        .character-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 12px;
          border-radius: 8px;
          background: var(--color-button-background-transparent);
          cursor: pointer;
          transition: all 0.2s;
          border: 2px solid transparent;
          height: 90px;
          width: 90px;

          &.active {
            border-color: var(--color-text-title);
            color: #1a1a1a;
          }

          &:hover {
            opacity: 0.8;
          }

          img {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            object-fit: cover;
            margin-bottom: 6px;
          }

          span {
            font-size: 14px;
            text-align: center;
            color: white;
          }
        }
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
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 12px;
        margin-bottom: 24px;
        max-height: 160px;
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
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 16px;

      .cancel-btn {
        padding: 12px 24px;
        border: 1px solid #333;
        background: var(--color-button-background-transparent);
        color: white;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          background: var(--color-button-background-transparent);
        }
      }

      .confirm-btn {
        padding: 12px 24px;
        background: linear-gradient(90deg, #00ffcc, #00bfff);
        color: white;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          opacity: 0.9;
        }
      }
    }
  }
}

@keyframes playing {
  0% {
    transform: scaleY(0.4);
  }
  100% {
    transform: scaleY(1);
  }
}
</style>
