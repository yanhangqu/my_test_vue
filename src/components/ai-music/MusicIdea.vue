<template>
  <div class="main-content">
    <div class="input-box input-box-prompt">
      <div class="input-area">
        <div class="input-box">
          <div class="input-upload">
            <div class="music-area">
              <span class="music-idea-text">歌词描述</span>
            </div>
            <textarea
              v-model="dramaObj.prompt"
              placeholder="请您输入您想要生成的歌词内容"
              :maxlength="maxChars"
              @input="handleInput"
              class="idea-input"
              style="overflow-x: auto"
            ></textarea>
          </div>
          <div class="input-footer">
            <div class="tags"></div>
            <div class="action-buttons ai-chat-buttons">
              <!-- AI写歌词按钮暂时注释 -->
            </div>
          </div>
        </div>

        <div class="input-box">
          <div class="input-upload">
            <div class="music-area">
              <span class="music-idea-text">歌曲描述</span>
            </div>
            <textarea
              v-model="dramaLyrObj.description"
              placeholder="请您输入您想要生成的歌曲内容"
              :maxlength="maxChars"
              @input="handleInput"
              class="idea-input"
              style="overflow-x: auto"
            ></textarea>
          </div>
          <div class="input-footer">
            <div class="tags"></div>
            <div class="action-buttons">
              <div class="char-counter">{{ currentChars }}/{{ maxChars }}</div>
              <div class="duration-popover-box">
                <el-popover
                  ref="digitalModePopoverRef"
                  popper-class="popper-duration-popover"
                  placement="top-start"
                  :teleported="false"
                  trigger="click"
                >
                  <template #reference>
                    <el-button size="small" class="tag duration-tag">
                      {{ selectedDigitalMode.label }}
                    </el-button>
                  </template>
                  <div class="duration-popover">
                    <span class="duration-title">选择模式</span>
                    <div class="duration-options">
                      <el-button
                        v-for="option in digitalMode.options"
                        :key="option.value"
                        :type="selectedDigitalMode.value === option.value ? 'default' : 'primary'"
                        @click="handleModeChange(option)"
                        class="duration-btn"
                      >
                        {{ option.label }}
                      </el-button>
                    </div>
                  </div>
                </el-popover>
              </div>

              <el-popover
                popper-class="upload-tip-popover"
                placement="top"
                :teleported="false"
                trigger="hover"
                content="仅支持MP3格式，小于10MB"
              >
                <template #reference>
                  <div v-if="!uploadedFile" class="upload-btn" @click="handleFileUpload">
                    <div class="upload-icon-wrapper">
                      <SvgIcon name="aimusic-upfile" size="26" />
                    </div>
                    <span class="upload-text">上传参考文件</span>
                  </div>
                </template>
              </el-popover>

              <!-- 显示已上传的文件信息 -->
              <div v-if="uploadedFile" class="uploaded-file-info">
                <span class="file-name">{{ uploadedFile.filename }}</span>
                <SvgIcon
                  name="aivideo-delete"
                  size="16"
                  @click="removeUploadedFile"
                  class="remove-file-icon"
                />
              </div>

              <!-- 显示星币数 -->
              <div class="star-coin-info coin-btn">
                <!--<span v-if="isFetchingStarCoin" class="coin-loading">获取中...</span>-->
                <span class="coin-value">{{ starCoinCount }}</span>
                <span class="coin-btn">星币</span>
              </div>

              <a class="ai-btn" data-text="AI对话" @click="handleAiLyricButtonClick">AI写歌词</a>

              <el-button
                type="primary"
                @click="startCreation"
                class="create-btn"
                :loading="isCreating || isUploading"
              >
                {{ isCreating ? '创作中...' : '开始创作' }}
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage, type PopoverInstance } from 'element-plus'
import SvgIcon from '../SvgIcon.vue'
import { generateRole, uploadMusicFile, getFreeStarCoin } from '@/api/music'
import { useUserStore } from '@/store/user'
import { useRouter } from 'vue-router'
const userStore = useUserStore()
const router = useRouter()
// 定义事件
const emit = defineEmits(['musicCreated', 'ai-lyric-click'])

// 接收父组件传递的初始数据
const props = defineProps({
  initialData: {
    type: Object,
    default: () => ({
      prompt: '',
      description: '',
      type: '',
      referenceFile: ''
    })
  }
})

// 星币数状态
const starCoinCount = ref(0)
const isFetchingStarCoin = ref(false)

// 上传文件相关状态
const uploadedFile = ref<{ id: string; filename: string } | null>(null)
const isUploading = ref(false)

// 表单数据
const dramaObj = ref({
  prompt: ''
})

const dramaLyrObj = ref({
  description: ''
})

// 模式选择相关
const digitalModePopoverRef = ref<PopoverInstance>()
const selectedDigitalMode = ref({ value: 'normal', label: '歌曲' })
const digitalMode = ref({
  options: [
    { value: 'normal', label: '歌曲' },
    { value: 'master', label: '纯音乐' }
  ]
})

const isCreating = ref(false)

// 数据定义
const maxChars = 10000
const currentChars = computed(
  () => dramaObj.value.prompt.length + dramaLyrObj.value.description.length
)

// 处理输入
const handleInput = () => {
  // 可以添加输入验证逻辑
}

// 获取星币数
const fetchStarCoin = async () => {
  try {
    isFetchingStarCoin.value = true
    const { info, msg, code } = await getFreeStarCoin()

    if (code == 0) {
      starCoinCount.value = info || 0
    } else {
      ElMessage.error(msg || '获取星币数失败')
    }
  } catch (error) {
    console.error('获取星币数失败:', error)
    ElMessage.error('获取星币数失败')
  } finally {
    isFetchingStarCoin.value = false
  }
}

// 处理文件上传
const handleFileUpload = async () => {
  try {
    // 创建文件输入元素
    const fileInput = document.createElement('input')
    fileInput.type = 'file'
    fileInput.accept = 'audio/mp3'

    fileInput.onchange = async event => {
      const files = (event.target as HTMLInputElement).files
      if (!files || files.length === 0) return

      const file = files[0]

      // 验证文件类型
      if (!file.type.includes('audio/mp3') && !file.name.toLowerCase().endsWith('.mp3')) {
        ElMessage.error('仅支持MP3格式文件')
        return
      }

      // 验证文件大小
      if (file.size > 10 * 1024 * 1024) {
        ElMessage.error('文件大小不能超过10MB')
        return
      }

      isUploading.value = true

      try {
        // 调用上传接口
        const formData = new FormData()
        formData.append('file', file)

        //歌曲类型
        if (selectedDigitalMode.value.value == 'normal') {
          formData.append('purpose', 'reference')
        } else if (selectedDigitalMode.value.value == 'master') {
          formData.append('purpose', 'instrumental')
        }

        const { info, msg, code } = await uploadMusicFile(formData)

        if (code == 0) {
          uploadedFile.value = {
            id: info.id,
            filename: info.filename,
            bytes: info.bytes,
            createdAt: info.created_at
          }
          ElMessage.success('文件上传成功')
        } else {
          ElMessage.error(msg || '上传失败')
        }
      } catch (error) {
        console.error('文件上传失败:', error)
        //ElMessage.error('文件上传失败，请稍后重试')
      } finally {
        isUploading.value = false
      }
    }

    fileInput.click()
  } catch (error) {
    console.error('文件上传出错:', error)
    ElMessage.error('文件上传出错')
  }
}

// 移除已上传文件
const removeUploadedFile = () => {
  uploadedFile.value = null
    // 添加强制更新
  nextTick(() => {
    console.log('文件已清除，视图应更新')
  })
}

// 处理模式变化
const handleModeChange = (option: { value: string; label: string }) => {
  selectedDigitalMode.value = option
  ElMessage.info(`已切换到${option.label}`)

  // 切换模式时清除已上传的文件
  removeUploadedFile()

  digitalModePopoverRef?.hide()
}

// AI写歌词按钮点击事件处理
const handleAiLyricButtonClick = () => {
  emit('ai-lyric-click')
}

// 开始创作
const startCreation = async () => {
  if (!userStore.token) {
    router.push({ name: 'Login' })
    return
  }
  // 歌曲模式：必须有歌词描述
  if (selectedDigitalMode.value.value == 'normal') {
    if (!dramaObj.value.prompt.trim()) {
      ElMessage.warning('请输入歌词')
      return
    }
  }  // 纯音乐模式：必须有歌曲描述，且需要有歌词或参考文件
  else {
    
    // 纯音乐模式下，需要至少有歌词或参考文件之一
    if (!uploadedFile.value && !dramaLyrObj.value.description.trim()) {
      ElMessage.warning('请输入歌曲描述或上传参考文件')
      return
    }
  }

  isCreating.value = true

  try {
    // 构造请求参数
    const params = {
      prompt: dramaObj.value.prompt,
      description: dramaLyrObj.value.description,
      musicType: selectedDigitalMode.value.value == 'normal' ? 0 : 1,
      ...(uploadedFile.value && { referenceFile: uploadedFile.value.id })
    }

    // 发送请求
    const { info, msg, code } = await generateRole(params)

    if (code == 0 && info) {
      ElMessage.success('音乐创作请求已提交')

      // 构造音乐卡片数据并发送给父组件
      const newMusicItem = {
        id: info.id,
        status: info.status,
        date: new Date()
          .toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
          })
          .replace(/\//g, '.'),
        type: info.musicType === 0 ? '歌曲' : '纯音乐',
        lyricDesc: info.prompt || '暂无描述',
        songDesc: info.description || '暂无描述',
        music: [
          {
            title: `歌曲1`,
            url: '',
            cover: 'https://picsum.photos/200/300'
          },
          {
            title: '歌曲2',
            url: '',
            cover: 'https://picsum.photos/200/300'
          }
        ]
      }

      // 发送事件给父组件
      emit('musicCreated', newMusicItem)

      // 清空输入框
      dramaObj.value.prompt = ''
      dramaLyrObj.value.description = ''
      // 清空上传的文件
      uploadedFile.value = null
    } else if (code === 'A0300') {
      ElMessage.error(msg)
    } else {
      ElMessage.error(msg || '创作失败')
    }
  } catch (error) {
    console.error('音乐创作失败:', error)
    //ElMessage.error('音乐创作失败，请稍后重试')
  } finally {
    isCreating.value = false
  }
}

// 监听初始数据变化并更新表单
watch(
  () => props.initialData,
  newData => {
    if (newData && (newData.prompt || newData.description || newData.type)) {
      dramaObj.value.prompt = newData.prompt || ''
      dramaLyrObj.value.description = newData.description || ''

      // 设置类型
      if (newData.type) {
        // 如果传入的是对象（包含value和label）
        if (typeof newData.type === 'object' && newData.type.value) {
          selectedDigitalMode.value = newData.type
        }
        // 如果传入的是字符串（"歌曲"或"纯音乐"）
        else if (typeof newData.type === 'string') {
          selectedDigitalMode.value =
            newData.type === '歌曲'
              ? { value: 'normal', label: '歌曲' }
              : { value: 'master', label: '纯音乐' }
        }
      }

      // 处理参考文件
      if (newData.referenceFile) {
        uploadedFile.value = {
          id: newData.referenceFile,
          filename: newData.referenceFileName || '参考文件.mp3'
        }
        console.log('上传文件', uploadedFile.value)
      }
    }
  },
  { immediate: true, deep: true }
)

// 暴露方法给父组件调用
const setEditData = data => {
  if (data) {
    dramaObj.value.prompt = data.prompt || ''
    dramaLyrObj.value.description = data.description || ''

    // 设置类型
    if (data.type) {
      selectedDigitalMode.value = data.type
    }
  }
}

// 页面加载时获取星币数
onMounted(() => {
  fetchStarCoin()
})

// 暴露方法给父组件
defineExpose({
  setEditData
})
</script>

<style scoped>
/* 已上传文件信息样式 */
.uploaded-file-info {
  display: flex;
  align-items: center;
  border-radius: 4px;
  padding: 4px 8px;
  margin-right: 10px;
  max-width: 150px;
  background: rgba(24, 28, 36, 1);

  box-sizing: border-box;
  border-image: linear-gradient(90deg, rgba(252, 0, 255, 1) 0%, rgba(10, 210, 223, 1) 100%) 1;
}

.file-name {
  font-size: 12px;
  color: #1aeeeb;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-right: 5px;
}

.remove-file-icon {
  cursor: pointer;
  color: #ff4d4f;
  flex-shrink: 0;
}

.remove-file-icon:hover {
  color: #ff7875;
}

/* 星币信息样式 */
.star-coin-info {
  display: flex;
  align-items: center;
  border-radius: 4px;
  padding: 4px 8px;
  margin-right: 10px;
  font-size: 12px;
}

.coin-label {
  color: #1aeeeb;
  margin-right: 5px;
}

.coin-value {
  color: white;
  font-weight: bold;
}

.coin-loading {
  color: #999;
}

:deep(.duration-popover-box) {
  padding: 5px 10px;
  width: auto;
}

:deep(.popper-duration-popover) {
  width: 190px !important;
  min-width: 190px !important;
  max-width: 190px !important;
  padding: 10px !important;
}

:deep(.popper-duration-popover) .duration-title {
  line-height: 30px;
  font-size: 12px;
  margin-bottom: 5px;
  display: block;
}

:deep(.popper-duration-popover) .duration-btn {
  height: 20px;
  opacity: 1;
  border-radius: 6px;
  font-size: 12px;
  border: none;
  margin: 5px;
  display: flex;
  position: relative;

  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
  padding: 10px 20px;
}

:deep(.duration-popover-box .tag.duration-tag) {
  width: 80px;
  height: 24px;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.1);
  /* 增加半透明边框 */
  /*border: 1px solid rgba(255, 255, 255, 0.2);*/
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  color: #fff;
}

:deep(.upload-tip-popover) {
  background: 1px solid rgba(58, 63, 92, 0.5) !important;
  width: 150px !important;
  border: 0px solid rgba(26, 238, 243, 1) !important;
  border-radius: 8px !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3) !important;
  padding: 6px 8px !important;
  max-width: 300px;
  color: #fff !important;
  font-size: 10px !important;
}

.duration-options {
  display: flex;
  flex-wrap: row;
}

.duration-btn:hover {
  background: #1aeeeb;
  color: #232533;
  transform: scale(1.02);
}

.input-box-prompt {
  width: 100%;
  background: transparent !important;
}

.input-box-prompt .input-area {
  padding-top: 0px;
}

.input-area {
  padding: 10px;
  background: rgba(24, 28, 36, 1);
  position: relative;
  box-sizing: border-box;
  border: none;
  overflow: hidden;
}

.input-area::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 1px;
  background: var(--color-border-linear-blue);
  /* background: linear-gradient(90deg, #fc00ff 0%, #0ad2df 100%); */
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  z-index: 1;
}

.input-box-prompt .input-area {
  border-radius: 8px 8px 8px 8px !important;
  margin-top: 0px;
}

.input-box-prompt .input-area::before {
  border-radius: 8px 8px 8px 8px !important;
}

:deep(.input-area) {
  border: none !important;
  box-shadow: none !important;
}

.idea-input {
  width: 98%;
  height: 30px;
  min-height: 30px;
  padding: 0;
  border: none;
  border-radius: 2px;
  background: none;
  color: var(--color-text-title);
  font-size: 12px;
  resize: vertical;
  outline: none;
  transition: all 0.3s ease;
  margin-left: 10px;
  max-width: calc(100% - 20px);
}

.idea-input:focus {
  box-shadow: none;
  border: none;
}

.input-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 5px;
}

.tags {
  display: flex;
  gap: 12px;
}

.tags .tag {
  width: 120px;
  height: 48px;
  border-radius: 6px;
  background: var(--color-button-background-transparent);
  font-size: 14px;
  color: var(--color-text-title);
}

.action-buttons {
  display: flex;
  align-items: center;
}

.action-buttons .ai-btn {
  width: 80px;
  height: 35px;
  min-height: 35px;
  opacity: 1;
  background: linear-gradient(90deg, rgba(146, 254, 157, 1) 0%, rgba(0, 201, 255, 1) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-size: 14px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 28px;
  color: rgba(146, 254, 157, 1);
  text-align: left;
  vertical-align: top;
}

.action-buttons .ai-btn:hover {
  cursor: pointer;
}

.action-buttons .coin-btn {
  opacity: 1;
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 28.96px;
  text-align: left;
}

.create-btn {
  border-radius: 40px;
  background: var(--color-button-background-linear-green1);
  font-size: 12px !important;
  font-weight: 400;
  color: #000;
  letter-spacing: 0px;
  min-height: 30px;
  margin-right: 10px;
  padding: 1px 10px !important;
}

.char-counter {
  display: none;
  color: var(--color-text-title);
  font-size: 20px;
}

.input-box {
  display: flex;
  flex-direction: column;
}

.input-upload {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
}

.input-upload:first-child {
  margin-top: 10px;
}

.music-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100px;
  height: 20px;
  opacity: 1;
}

.music-idea-text {
  opacity: 1;
  font-size: 14px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 23.17px;
}

.upload-btn {
  color: white;
  padding: 4px 8px;
  height: 24px;
  border-radius: 6px;
  transition: all 0.3s ease;
  position: relative;
  background: rgba(255, 255, 255, 0.1);
  cursor: pointer;
  display: flex;
  align-items: center;
}

.upload-btn:hover {
  /*background: rgba(24, 28, 36, 1);*/
  border-color: #00f2fe;
}

.upload-icon-wrapper {
  position: relative;
  width: 15px;
  height: 15px;
  display: flex;
  justify-content: center;
  align-items: center;
}

:deep(.upload-text) {
  font-size: 12px !important;
  line-height: 18px !important;
  opacity: 1;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 23.17px;
  text-align: center;
  vertical-align: top;
}

.drama-idea-container {
  position: relative;
  width: 100%;
  overflow: hidden;
  background: transparent !important;
}

.main-content {
  position: relative;
  z-index: 2;
  padding: 0px;
  background: transparent !important;
  margin: 0 auto;
  color: white;
}

.digital-upload-row {
  width: 30%;
  display: flex;
  gap: 15px;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: wrap;
}

.digital-upload-row .digital-upload-card:last-child {
  margin-left: 0;
}

.el-button + .el-button {
  margin-left: 0px;
}
</style>
