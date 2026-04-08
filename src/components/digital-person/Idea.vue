<template>
  <div class="main-content">
    <div class="main-input-box input-box-digital">
      <!-- 新增外层渐变边框容器 -->
      <div class="input-border-wrapper">
        <div class="input-area">
          <div class="input-box">
            <div class="input-upload input-upload-digital">
              <div class="digital-upload-row">
                <!-- 修改：添加角色上传功能 -->
                <div
                  class="digital-upload-card"
                  @click="addRole"
                  v-if="!uploadedRole && !selectedRefImg"
                >
                  <span class="plus">+</span>
                  <span class="upload-text">角色</span>
                </div>
                <!-- 显示已上传的角色图片 -->
                <div v-else-if="uploadedRole" class="uploaded-role-preview">
                  <img :src="uploadedRole.url" alt="上传的角色" class="preview-image" />
                  <SvgIcon
                    name="aivideo-delete"
                    size="16"
                    @click.stop="removeRole"
                    class="remove-role-icon"
                  />
                </div>
                <!-- 显示参考图片 -->
                <div v-else-if="selectedRefImg" class="uploaded-role-preview">
                  <img :src="selectedRefImg" alt="参考图片" class="preview-image" />
                  <SvgIcon
                    name="aivideo-delete"
                    size="16"
                    @click.stop="clearReferenceImage"
                    class="remove-role-icon"
                  />
                </div>

                <!-- 音色 -->
                <div
                  class="digital-upload-card"
                  @click="openVoiceSelectModal"
                  v-if="!voiceData?.name"
                >
                  <span class="plus">+</span>
                  <span class="upload-text">音色</span>
                </div>
                <div
                  class="digital-upload-card voice-card"
                  @click="openVoiceSelectModal"
                  v-else-if="voiceData?.name"
                >
                  <SvgIcon
                    name="aivideo-delete"
                    size="10"
                    style="position: absolute; right: 6px; top: 6px"
                    @click.stop="deleteVoiceData"
                  />
                  <div class="voice-play-button" @click.stop="playVoice(voiceData)">
                    <svg
                      v-if="!playingVoice || playingVoice.id !== voiceData.id"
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
                  <span class="upload-text">{{ voiceData.name }}</span>
                </div>

                <!-- 修改：添加音频上传功能 -->
                <div
                  class="digital-upload-card"
                  @click="addAudio"
                  v-if="!uploadedAudio && !selectedAudio"
                >
                  <span class="plus">+</span>
                  <span class="upload-text">添加音频</span>
                </div>
                <!-- 显示已上传的音频文件 -->
                <div v-else-if="uploadedAudio" class="uploaded-audio-preview">
                  <div class="audio-info">
                    <SvgIcon name="aivideo-audio" size="20" />
                    <span class="audio-name">{{ uploadedAudio.name }}</span>
                    <SvgIcon
                      name="aivideo-delete"
                      size="16"
                      @click.stop="removeAudio"
                      class="remove-audio-icon"
                    />
                  </div>
                </div>
                <!-- 显示参考音频 -->
                <div v-else-if="selectedAudio" class="uploaded-audio-preview">
                  <div class="audio-info">
                    <SvgIcon name="aivideo-audio" size="20" />
                    <span class="audio-name">参考音频</span>
                    <SvgIcon
                      name="aivideo-delete"
                      size="16"
                      @click.stop="clearReferenceAudio"
                      class="remove-audio-icon"
                    />
                  </div>
                </div>
              </div>
              <textarea
                v-model="dramaObj.prompt"
                placeholder="请输入角色的说话内容"
                :maxlength="maxChars"
                :disabled="uploadedAudio || selectedAudio"
                @input="handleInput"
                @blur="handleBlur"
                class="idea-input idea-input-digital"
              ></textarea>
            </div>
            <div class="input-footer">
              <div class="tags">
                <!-- 修改为BaseSelect1组件 -->
                <!--<BaseSelect1
                  v-model:value="digitalMode.selectedType"
                  placement="top-start"
                  :options="digitalMode.options"
                  @change="handleModeChange"
                  class="digital-mode-select"
                  :modelValue="digitalMode.selectedType"
                />-->
              </div>
              <div class="action-buttons">
                <!-- 显示星币数 -->
                <!-- <div class="star-coin-info coin-btn">
                  <span class="coin-value">{{ digitalTotalStarCoin }}</span>
                  <span class="coin-btn">星币</span>
                </div> -->
                <div class="char-counter">{{ currentChars }}/{{ maxChars }}</div>
                <a class="ai-btn" data-text="AI对话" @click="handleAiVideoButtonClick">AI对话</a>
                <!-- 修改开始创作按钮，添加加载状态 -->
                <el-button
                  type="primary"
                  @click="startCreation"
                  class="btn create-btn"
                  :loading="isCreating"
                  :disabled="isCreating"
                >
                  <span v-if="digitalTotalStarCoin"
                    ><SvgIcon name="aimovie-star" />&nbsp;&nbsp;{{
                      digitalTotalStarCoin
                    }}&nbsp;&nbsp;</span
                  >{{ isCreating ? '提交中...' : '开始创作' }}
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import SvgIcon from '../SvgIcon.vue'
import BaseSelect1 from '@/components/common/BaseSelect1.vue'
import { ElMessage, type PopoverInstance } from 'element-plus'
import {
  generateDigital,
  getDigitalStarCoin,
  getDigitalCoinDuration,
  getDigitalDurationByUrl
} from '@/api/video'
import { usePlotStore } from '@/store/plot'
import { generateMp3 } from '@/api/movie'
import VoiceModal from '../shot/VoiceModal.vue'
import { useUserStore } from '@/store/user'
const userStore = useUserStore()
const plotStore = usePlotStore()

// 定义props
const props = defineProps({
  editData: {
    type: Object,
    default: null
  },
  voiceData: {
    type: Object,
    default: () => {}
  }
})

// 星币数状态
const digitalStarCoin = ref(0) //数字人单秒的星币数
const digitalTotalStarCoin = ref(0) //数字人星币数

// 核心数据
const dramaObj = ref({
  imagine: 0,
  prompt: ''
})
const activeTab = ref('digital')
const maxChars = 150 // 最大字符数
const currentChars = computed(() => dramaObj.value.prompt.length)

// 定义事件
const emit = defineEmits([
  'ai-video-click',
  'creation-started',
  'edit-item',
  'open-voice-modal',
  'clear'
])

// 添加watch来监听editData的变化
watch(
  () => props.editData,
  newData => {
    console.log('监听到editData变化:', newData)
    if (newData) {
      populateEditData(newData)
    }
  },
  { immediate: true }
)

// 填充编辑数据到表单
const populateEditData = (data: any) => {
  // 设置提示文本
  dramaObj.value.prompt = data.prompt || ''

  // 处理模式设置
  digitalMode.value.selectedType = data?.digitalPersonTypeEnum

  // 如果有参考图片URL，则设置显示
  // 处理参考图片URL
  if (data.refImg) {
    selectedRefImg.value = data.refImg
    // 只有在数字人标签页才设置角色图片
    uploadedRole.value = {
      url: data.refImg,
      file: new File([], '图片.jpg') // 创建一个空文件作为占位符
    }
  } else {
    // 清除角色图片
    if (uploadedRole.value) {
      URL.revokeObjectURL(uploadedRole.value.url)
      uploadedRole.value = null
    }
    selectedRefImg.value = ''
  }
  // 处理音频URL
  if (data.audio) {
    selectedAudio.value = data.audio
    // 数字人编辑时，直接计算星币

    console.log('数字人编辑时，直接计算星币')
    calculateDigitalStarCoin(data.audio)
  } else {
    handleBlur()
    // 清除音频
    uploadedAudio.value = null
    selectedAudio.value = null
  }
}
// 添加数字人星币计算方法
const calculateDigitalStarCoin = async (audioUrl: string) => {
  if (!audioUrl) return

  try {
    // 构造请求参数
    const params: any = {
      url: audioUrl
    }
    console.log('参考音频时长333:', params)
    const durationResult = await getDigitalDurationByUrl(params)
    audioDuration.value = durationResult.info
    console.log('参考音频时长333:', durationResult)
    if (durationResult.code == 0) {
      digitalTotalStarCoin.value = Math.ceil(digitalStarCoin.value * durationResult.info)
    }
  } catch (error) {
    console.error('获取参考音频时长失败:', error)
  }
}

// 根据类型获取标签页
const getTypeTab = (type: string) => {
  /*if (type === 'digitalPerson') {
    return 'digital'
  }*/
  return 'digital'
}

// 上传文件相关状态
const uploadedAudio = ref<{ name: string; file: File } | null>(null)
const uploadedRole = ref<{ url: string; file: File } | null>(null) // 上传角色图片

// 数字人配置
const digitalMode = ref({
  selectedType: 'NORMAL', // ← 修改为默认选中“普通模式”
  options: [
    { value: 'NORMAL', label: '普通模式' },
    { value: 'SMART', label: '灵动模式' },
    { value: 'PREMIUM', label: '优质模式' }
  ]
})

// 修改处理模式变化的函数
const handleModeChange = (mode: string) => {
  digitalMode.value.selectedType = mode
  let label = ''
  digitalMode.value.options.forEach(option => {
    // 如果匹配上，结束循环
    if (option.value === mode) {
      label = option.label
      return
    }
  })
  ElMessage.info(`已切换到${label}`)
}

const selectedRefImg = ref('')
const selectedAudio = ref(null)

// AI写歌词按钮点击事件处理
const handleAiVideoButtonClick = () => {
  emit('ai-video-click')
}

// 获取星币数
const fetchStarCoin = async () => {
  try {
    // 获取数字人单秒价格
    const digitalResult = await getDigitalStarCoin()
    if (digitalResult.code == 0) {
      digitalStarCoin.value = digitalResult.info || 0
    }
  } catch (error) {
    console.error('获取星币数失败:', error)
  }
}

// 监听音频上传变化，计算数字人总星币
watch([uploadedAudio, selectedAudio], async ([newAudio, newAudioUrl]) => {
  console.log('音频文件变化:', { newAudio, newAudioUrl })

  // 优先处理上传的音频文件
  if (newAudio && newAudio.file) {
    try {
      // 构造请求参数
      const params: any = {
        file: newAudio.file
      }
      // 获取音频时长
      const durationResult = await getDigitalCoinDuration(params)
      audioDuration.value = durationResult.info
      console.log('上传音频时长:', durationResult.info)
      if (durationResult.code == 0) {
        // 计算总星币 = 单秒星币 × 音频时长
        digitalTotalStarCoin.value = Math.ceil(digitalStarCoin.value * durationResult.info)
      }
    } catch (error) {
      console.error('获取上传音频时长失败:', error)
    }
  }
  // 如果没有上传音频但有音频URL（编辑情况）
  else if (newAudioUrl) {
    try {
      // 构造请求参数
      const params: any = {
        url: newAudioUrl
      }
      console.log('参考音频时长:', newAudioUrl)
      // 获取音频时长
      const durationResult = await getDigitalDurationByUrl(params)
      console.log('参考音频时长:', durationResult)
      audioDuration.value = durationResult.info
      if (durationResult.code == 0) {
        // 计算总星币 = 单秒星币 × 音频时长
        digitalTotalStarCoin.value = Math.ceil(digitalStarCoin.value * durationResult.info)
      }
    } catch (error) {
      console.error('获取参考音频时长失败:', error)
    }
  }
  // 如果既没有上传音频也没有参考音频URL
  else {
    // digitalTotalStarCoin.value = 0
  }
})

// 路由与Store
const router = useRouter()
const plot = ref({
  selectedType: '',
  options: []
})
const category = ref({
  selectedType: '',
  options: []
})

// 方法
// 修改：添加角色上传功能
const addRole = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.png,.jpg,.jpeg'
  input.onchange = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (file) {
      // 验证文件类型
      const validExtensions = ['.png', '.jpg', '.jpeg']
      const fileName = file.name.toLowerCase()
      const fileExtension = fileName.substring(fileName.lastIndexOf('.'))

      if (!validExtensions.includes(fileExtension)) {
        ElMessage.error('只支持 PNG、JPG、JPEG 格式的图片')
        return
      }

      // 验证文件大小（例如限制为5MB）
      if (file.size > 5 * 1024 * 1024) {
        ElMessage.error('图片文件大小不能超过5MB')
        return
      }

      const url = URL.createObjectURL(file)
      uploadedRole.value = {
        url: url,
        file: file
      }
      // 清除参考图片URL，因为我们现在有了新的上传文件
      selectedRefImg.value = ''
      //ElMessage.success('角色图片上传成功')
    }
  }
  input.click()
}

// 修改：删除角色图片
const removeRole = () => {
  if (uploadedRole.value) {
    URL.revokeObjectURL(uploadedRole.value.url)
    uploadedRole.value = null
    //ElMessage.info('角色图片已删除')
  }
  // 同时清除参考图片URL
  selectedRefImg.value = ''
}

// 修改：添加音频上传功能
const addAudio = () => {
  if (dramaObj.value.prompt) {
    return
  }
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.mp3,.ogg'
  input.onchange = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (file) {
      // 验证文件类型
      const validExtensions = ['.mp3', '.ogg']
      const fileName = file.name.toLowerCase()
      const fileExtension = fileName.substring(fileName.lastIndexOf('.'))

      if (!validExtensions.includes(fileExtension)) {
        ElMessage.error('只支持 MP3、OGG 格式的音频')
        return
      }

      // 验证文件大小（例如限制为10MB）
      if (file.size > 10 * 1024 * 1024) {
        ElMessage.error('音频文件大小不能超过10MB')
        return
      }

      uploadedAudio.value = {
        name: file.name,
        file: file
      }
      // 清除参考音频URL，因为我们现在有了新的上传文件
      selectedAudio.value = null
      ElMessage.success('音频上传成功')
    }
  }
  input.click()
}

// 修改：删除音频
const removeAudio = () => {
  if (uploadedAudio.value) {
    uploadedAudio.value = null
  }
  // 同时清除参考音频URL
  selectedAudio.value = null
}

const handleInput = () => {} // 输入处理（可扩展验证逻辑）
const audioDuration = ref(0)
const handleBlur = async () => {
  const textLen = dramaObj.value.prompt.length
  let audioLen = Math.ceil(textLen * 0.3 + 2) > 180 ? 180 : Math.ceil(textLen * 0.3 + 2)
  if (!textLen) {
    audioLen = 0
  }
  audioDuration.value = audioLen
  digitalTotalStarCoin.value = Math.ceil(digitalStarCoin.value * audioLen)
  if (!props.voiceData.id || !dramaObj.value.prompt) {
    return
  }
  // 试听功能
  const params = {
    voiceModel: props.voiceData.id,
    text: dramaObj.value.prompt
  }
  const { info } = await generateMp3(params)
  audioUrl.value = info.url
}

// 添加执行状态ref
const isCreating = ref(false)

// 修改 startCreation 函数以支持友好的交互提示
const startCreation = async () => {
  if (!userStore.token) {
    router.push({ name: 'Login' })
    return
  }
  // 设置执行状态为true，显示正在执行提示
  isCreating.value = true

  try {
    // 构造请求参数
    const params: any = {
      prompt: dramaObj.value.prompt,
      voiceModel: props.voiceData.id,
      audioDuration: audioDuration.value,
      digitalPersonTypeEnum: digitalMode.value.selectedType
    }

    // 检查是否有上传的角色图片或参考图片
    if (!uploadedRole.value && !selectedRefImg.value) {
      ElMessage.error('缺少角色图片')
      return
    }
    // 检查是否有上传的音频或参考音频
    if (!uploadedAudio.value && !selectedAudio.value && !dramaObj.value.prompt) {
      ElMessage.error('缺少音频')
      return
    }

    // 如果有参考图片URL
    if (selectedRefImg.value) {
      params.refImg = selectedRefImg.value
    } else if (uploadedRole.value) {
      // 如果有上传的角色图片
      params.imageFile = uploadedRole.value.file
    }

    // 如果有参考音频URL
    if (selectedAudio.value) {
      params.audioUrl = selectedAudio.value
    } else if (uploadedAudio.value) {
      // 如果有上传的音频
      params.audioFile = uploadedAudio.value.file
    }

    // 显示正在执行的提示
    ElMessage.info('正在提交任务，请稍候...')

    //console.log('生成参数:', params)
    // 调用生成接口
    const { info, msg, code } = await generateDigital(params)
    if (code == 0) {
      // 将sourceId传递给父组件用于轮询
      emit('creation-started', info.sourceId)

      //清空所有输入框内容
      clearAllInputs()

      ElMessage.success('任务已提交，正在生成中...')
    } else {
      ElMessage.error(msg || '生成失败')
    }
  } catch (error) {
    console.error('生成失败:', error)
    //ElMessage.error('生成失败')
  } finally {
    // 无论成功或失败，都将执行状态设为false
    isCreating.value = false
  }
}

// 清空所有输入框内容，包括所有图片和输入文字
const clearAllInputs = () => {
  // 清空输入文字
  dramaObj.value.prompt = ''

  // 清空所有上传的图片和文件
  if (uploadedAudio.value) {
    uploadedAudio.value = null
  }

  if (uploadedRole.value) {
    URL.revokeObjectURL(uploadedRole.value.url)
    uploadedRole.value = null
  }

  emit('clear')
  digitalTotalStarCoin.value = 0
}

// 添加清除参考图片的函数
const clearReferenceImage = () => {
  selectedRefImg.value = ''
  if (uploadedRole.value) {
    URL.revokeObjectURL(uploadedRole.value.url)
    uploadedRole.value = null
  }
  //ElMessage.info('参考图片已清除')
}

// 添加清除参考音频的函数
const clearReferenceAudio = () => {
  selectedAudio.value = null
  if (uploadedAudio.value) {
    uploadedAudio.value = null
  }
  //ElMessage.info('参考音频已清除')
}
const audioUrl = ref('')
const playingVoice = ref(null)
const audio = ref(null)
const playVoice = async voice => {
  // 试听功能
  const params = {
    voiceModel: props.voiceData.id,
    text: dramaObj.value.prompt
  }
  const { info } = await generateMp3(params)
  audioUrl.value = info.url
  // 如果正在播放同一个音频，停止播放
  if (playingVoice.value && playingVoice.value.id === voice.id) {
    stopVoice()
    return
  }

  // 停止当前播放的音频
  stopVoice()

  // 创建新的音频对象并播放
  if (dramaObj.value.prompt) {
    audio.value = new Audio(audioUrl.value)
  } else {
    audio.value = new Audio(voice.url)
  }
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
const openVoiceSelectModal = () => {
  emit('open-voice-modal', props.voiceData?.id)
}
const deleteVoiceData = () => {
  emit('clear')
}
// 页面加载时获取星币数
onMounted(() => {
  fetchStarCoin()
})

// 组件销毁时清理URL对象
onUnmounted(() => {
  if (uploadedRole.value) {
    URL.revokeObjectURL(uploadedRole.value.url)
  }
})
</script>

<style scoped lang="scss">
/* 星币信息样式 */
.star-coin-info {
  display: flex;
  align-items: center;
  border-radius: 4px;
  padding: 4px 8px;
  margin-right: 10px;
  font-size: 12px;
}

.coin-loading {
  color: #999;
}
.upload-text {
  width: 64px;
  height: 24px;
  opacity: 1;
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 16px;
  text-align: center;
  vertical-align: top;
}
/* 已上传图片预览样式 */
.uploaded-image-preview,
.uploaded-role-preview {
  position: relative;
  width: 70px;
  height: 80px;
  border-radius: 10px;
  overflow: hidden;
  margin: 0 0 10px 10px;
  border: 1px solid;
  box-sizing: border-box;
  border-image: linear-gradient(90deg, rgba(252, 0, 255, 1) 0%, rgba(10, 210, 223, 1) 100%) 1;

  .preview-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .remove-image-icon,
  .remove-role-icon {
    position: absolute;
    top: 4px;
    right: 4px;
    cursor: pointer;
    border-radius: 50%;
    padding: 2px;

    &:hover {
      background: rgba(0, 0, 0, 0.5);
    }
  }
}
.uploaded-role-preview {
  margin-left: 5px;
  width: 60px;
}
/* 已上传音频预览样式 */
.uploaded-audio-preview {
  position: relative;
  width: 60px;
  height: 80px;
  border-radius: 10px;
  overflow: hidden;
  margin: 0 0 10px 0;
  border: 1px solid;
  box-sizing: border-box;
  border-image: linear-gradient(90deg, rgba(252, 0, 255, 1) 0%, rgba(10, 210, 223, 1) 100%) 1;
  background: rgba(24, 28, 36, 1);

  .audio-info {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    padding: 8px;
    box-sizing: border-box;

    .audio-name {
      font-size: 10px;
      color: #fff;
      text-align: center;
      margin-top: 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      width: 100%;
    }

    .remove-audio-icon {
      position: absolute;
      top: 4px;
      right: 4px;
      cursor: pointer;
      border-radius: 50%;
      padding: 2px;

      &:hover {
        background: rgba(0, 0, 0, 0.5);
      }
    }
  }
}

/* 1. 新增：外层渐变边框容器（核心修复） */
.input-border-wrapper {
  /* 渐变背景作为边框 */
  background: var(--color-border-linear-blue);
  /* 内边-padding=边框宽度 */
  padding: 1px;
  /* 圆角与内部容器一致 */
  border-radius: 8px;
  /* 继承父容器宽度，确保布局一致 */
  box-sizing: border-box;
}

/* 2. 修复input-area：移除border-image，使用纯色边框+背景裁剪 */
.input-area {
  padding: 10px;
  /* 关键：内部容器用纯色边框，通过外层容器实现渐变 */
  border: none;
  background: rgba(24, 28, 36, 1); /* 与页面背景一致，避免透底 */
  border-radius: 8px; /* 与外层容器圆角一致 */
  box-sizing: border-box;
  /* 清除原有伪元素（原渐变实现方式） */
  &::before {
    display: none !important;
  }
}

/* 3. 保留原有样式，确保其他布局正常 */
:deep(.popper-duration-popover) {
  width: 190px !important;
  min-width: 190px !important;
  max-width: 190px !important;
  padding: 10px !important;
  .duration-title {
    line-height: 30px;
    display: block;
  }
}

:deep(.idea-input-digital) {
  color: #ffffff !important;
  opacity: 1 !important;
  &::-webkit-input-placeholder,
  &::-moz-placeholder,
  &:-ms-input-placeholder {
    color: #ffffff !important;
    opacity: 1 !important;
  }
}

.drama-idea-container {
  position: relative;
  width: 100%;
  overflow: hidden;
  background: transparent !important; /* 容器背景透明 */
}

.main-content {
  position: relative;
  z-index: 2;
  margin: 0 auto;
  color: white;
  transition: all 0.3s ease;
}

.input-area {
  width: 100%;
  padding: 10px;
  box-sizing: border-box;
  border-radius: 8px;
  border-image: linear-gradient(90deg, #fc00ff 0%, #0ad2df 100%) 1;
}

.input-box {
  position: relative;
  textarea {
    resize: none;
  }
}

.main-input-box {
  position: relative;
  textarea {
    resize: none;
  }
  width: 100%;
  background: rgba(24, 28, 36, 1);
  border-radius: 20px;
  //opacity: 0.8;
}

.idea-input {
  width: 100%;
  height: 100px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: none;
  color: var(--color-text-title);
  font-size: 16px;
  resize: vertical;
  outline: none;
  transition: all 0.3s ease;
}

.idea-input:focus {
  box-shadow: none;
  border: none;
}

.input-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.3s ease;
}

.tags {
  display: flex;
  gap: 6px;
  .tag {
    border-radius: 6px;
    background: var(--color-button-background-transparent);
    font-size: 12px;
    color: var(--color-text-title);
  }
  .digital-mode-select {
    :deep(.el-select__wrapper) {
      height: auto;
    }
  }
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 20px;
}

.action-buttons .ai-btn {
  opacity: 1;
  background: linear-gradient(90deg, rgba(146, 254, 157, 1) 0%, rgba(0, 201, 255, 1) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-size: 14px;
  font-weight: 400;
  letter-spacing: 0px;
  color: rgba(146, 254, 157, 1);
  text-align: left;
  vertical-align: top;
  cursor: pointer;
}

.action-buttons .coin-btn {
  height: 29px;
  opacity: 1;
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 29px;
  text-align: center;
}

.upload-btn {
  background: var(--color-button-background-transparent);
  color: white;
  padding: 8px 16px;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.create-btn {
  border-radius: 50px;
  background: var(--color-button-background-linear-green1);
  font-size: 14px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 10px;
  padding: 0px 10px;
  margin-right: 20px;
  min-height: 15px;
}

.char-counter {
  color: var(--color-text-primary);
  font-size: 12px;
}

.input-box {
  display: flex;
  flex-direction: column;
}

.digital-upload-row {
  width: 30%;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: wrap;
}

.digital-upload-row .digital-upload-card:last-child {
  margin-left: 10px;
}

.uploaded-audio-preview:last-child {
  margin-left: 10px;
}

.input-upload {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  margin-top: 10px;
}

.tab-bar {
  display: flex;
  gap: 10px;
  width: 50%;
  overflow: hidden;
  transition: all 0.3s ease;
}

.tab-bar .tab-btn {
  opacity: 1;
  border-radius: 6px;
  border: 1px solid rgba(26, 238, 243, 1);
  background: rgba(24, 28, 36, 1);
  color: #fff;
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 15px;
  margin-bottom: 10px;
}

.tab-bar .tab-btn.el-button--primary {
  background: linear-gradient(90deg, rgba(42, 245, 152, 1) 0%, rgba(0, 158, 253, 1) 100%);
  border: none;
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 12px;
  color: rgba(0, 0, 0, 1);
  text-align: left;
  vertical-align: top;
}

.digital-upload-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 80px;
  border-radius: 1px;
  background: rgba(24, 28, 36, 1);
  margin: 0 0 10px 10px;
  border: 0.4px solid rgba(255, 255, 255, 0.2);
  cursor: pointer;
  &:hover {
    color: var(--color-button-background-linear-green1);
    border-color: var(--color-button-background-linear-green1);
  }
}

.digital-upload-card .plus {
  opacity: 1;
  font-size: 20px;
}

.voice-card {
  position: relative;
}
.voice-play-button {
  position: absolute;
  bottom: -14px;
  right: -24px;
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
@keyframes playing {
  0% {
    transform: scaleY(0.4);
  }
  100% {
    transform: scaleY(1);
  }
}
</style>
