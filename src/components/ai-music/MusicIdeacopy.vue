<template>
  <div class="drama-idea-container">
    <div class="main-content">
      <div class="input-box input-box-aichat">
        <div class="input-area">
          <div class="input-box">
            <div class="input-upload">
              <div class="music-area" @click="uploaThumb">
                <span class="music-idea-text">歌词描述</span>
              </div>
              <textarea
                v-model="dramaObj.prompt"
                placeholder="请您输入您想要生成的歌词内容"
                :maxlength="maxChars"
                @input="handleInput"
                class="idea-input"
                style="overflow-x: auto;"
              ></textarea>
            </div>
            <div class="input-footer">
              <div class="tags"></div>
              <div class="action-buttons">
                <a class="ai-btn" data-text="AI对话">AI写歌词</a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="input-box input-box-prompt">
        <div class="input-area">
          <div class="input-box">
            <div class="input-upload">
              <div class="music-area" @click="uploaThumb">
                <span class="music-idea-text">歌曲描述</span>
              </div>
              <textarea
                v-model="dramaLyrObj.description"
                placeholder="请您输入您想要生成的歌曲内容"
                :maxlength="maxChars"
                @input="handleInput"
                class="idea-input"
                style="overflow-x: auto;"
              ></textarea>
            </div>
            <div class="input-footer">
              <div class="tags">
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
                          @click="handleModeChange(option); digitalModePopoverRef?.hide()"
                          class="duration-btn"
                        >
                          {{ option.label }}
                        </el-button>
                      </div>
                    </div>
                  </el-popover>
                </div>
              </div>
              <div class="action-buttons">
                <div class="char-counter">{{ currentChars }}/{{ maxChars }}</div>
                <el-popover
                  popper-class="upload-tip-popover"
                  placement="top"
                  :teleported="false"
                  trigger="hover"
                  content="仅支持MP3格式，上传时需大于30s小于120s，小于10MB"
                >
                  <template #reference>
                    <div class="upload-btn" @click="handleFileUpload">
                      <div class="upload-icon-wrapper">
                        <SvgIcon name="aimusic-upfile" size="26" />
                      </div>
                      <span class="upload-text">点击上传参考文件</span>
                    </div>
                  </template>
                </el-popover>
                <a class="coin-btn">10星币</a>
                <el-button type="primary" @click="startCreation" class="btn create-btn" :loading="isCreating">
                  {{ isCreating ? '创作中...' : '开始创作' }}
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<!-- MusicIdea.vue -->
<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type PopoverInstance } from 'element-plus'
import { usePlotStore } from '@/store/plot'
import SvgIcon from '../SvgIcon.vue'
import { generateRole } from '@/api/music'

const plotStore = usePlotStore()
const router = useRouter()

const durationPopoverRef = ref<PopoverInstance>()
// 定义事件发射器
const emit = defineEmits(['musicCreated'])

// 接收父组件传递的初始数据
const props = defineProps({
  initialData: {
    type: Object,
    default: () => ({
      prompt: '',
      description: '',
      type: ''
    })
  }
})
const dramaObj = ref({
  prompt: ''
})

const dramaLyrObj = ref({
  description: ''
})

// 添加数字人模式弹窗引用
const digitalModePopoverRef = ref<PopoverInstance>()

// 修改 selectedDigitalMode 的初始化
const selectedDigitalMode = ref({ value: 'normal', label: '普通模式' })

// 修改数字人模式选项
const digitalMode = ref({
  options: [
    { value: 'normal', label: '普通模式' },
    { value: 'master', label: '大师模式' }
  ],
})

const isCreating = ref(false)

const uploaThumb = () => {
  ElMessage.info('上传图片功能待开发')
}

// 定义数据
const maxChars = 10000 // 最大字符数
const currentChars = computed(() => dramaObj.value.prompt.length + dramaLyrObj.value.description.length)

// 处理输入
const handleInput = () => {
  // 可以添加输入验证逻辑
}

// 处理文件上传
const handleFileUpload = () => {
  ElMessage.info('文件上传功能待实现')
}

// 监听初始数据变化并更新表单
watch(() => props.initialData, (newData) => {
  if (newData && (newData.prompt || newData.description || newData.type)) {
    dramaObj.value.prompt = newData.prompt || ''
    dramaLyrObj.value.description = newData.description || ''
    
    // 设置类型
    if (newData.type) {
      selectedModel.value = newData.type
    }
  }
}, { immediate: true, deep: true })

// 暴露方法给父组件调用
const setEditData = (data) => {
  if (data) {
    dramaObj.value.prompt = data.prompt || ''
    dramaLyrObj.value.description = data.description || ''
    
    // 设置类型
    if (data.type) {
      selectedModel.value = data.type
    }
  }
}

// 开始创作
const startCreation = async () => {
  if (!dramaObj.value.prompt.trim() && !dramaLyrObj.value.description.trim()) {
    ElMessage.warning('请输入歌词描述或歌曲描述')
    return
  }

  isCreating.value = true
  
  try {
    // 构造请求参数
    const params = {
      prompt: dramaObj.value.prompt,           // 歌词描述
      description: dramaLyrObj.value.description, // 歌曲描述
      musicType: selectedModel.value === "歌曲" ? 0 : 1  // 类型: 0为歌曲, 1为纯音乐
    }
    
    // 发送请求
    const { info, msg, code } = await generateRole(params)
    
    if (code == 0 && info) {
      ElMessage.success('音乐创作请求已提交')
      
      // 构造音乐卡片数据并发送给父组件
      const newMusicItem = {
        id: info.id,
        status: info.status,
        date: new Date().toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        }).replace(/\//g, '.'),
        type: info.musicType === 0 ? '歌曲' : '纯音乐',
        lyricDesc: info.prompt || '暂无描述',
        songDesc: info.description || '暂无描述',
        music: [{
          title: `歌曲1`,
          url: '',
          cover: 'https://picsum.photos/200/300' // 默认封面图片
        }, {
        title: '歌曲2',
        url: '',
        cover: 'https://picsum.photos/200/300'
        }]
      }
      
      // 发送事件给父组件
      emit('musicCreated', newMusicItem)
      
      // 清空输入框
      dramaObj.value.prompt = ''
      dramaLyrObj.value.description = ''
    } else if (code === 'A0300') {
        ElMessage.error(msg)
      } else {
        ElMessage.error(msg || '创作失败')
    }
  } catch (error) {
    console.error('音乐创作失败:', error)
    ElMessage.error('音乐创作失败，请稍后重试')
  } finally {
    isCreating.value = false
  }
}

// 加载更多结果
const loadMoreResults = () => {
  ElMessage.info('加载更多结果功能待实现')
}
// 暴露方法给父组件
defineExpose({
  setEditData
})

</script>


<style scoped>
.digital-upload-row{
  width: 30%;
  display: flex;
  gap: 15px;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: wrap;
}
.digital-upload-row .digital-upload-card:last-child{
  margin-left: 0;
}

.input-box-aichat{
  width: 50%;
  padding: 0px;
  background: transparent !important; /* 容器背景透明 */
  margin-left: 25%;
  .input-area{
    margin-bottom: 5px;
  }
  .input-upload{
      height: 40px;
  }
  .idea-input{
      height: 50px;
  }
  
}
.input-box-prompt{
  width: 50%;
  background: rgba(24, 28, 36, 1);
  margin-left: 25%;
}
/* 上传提示弹窗样式 */
:deep(.upload-tip-popover) {
  background: rgba(8, 18, 29, 1) !important;
  width: 220px !important;
    border: 0.2px solid rgba(26, 238, 243, 1) !important;
  border-radius: 8px !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3) !important;
  padding: 12px 16px !important;
  max-width: 300px;
  color: #fff !important;
  font-size: 14px !important;
  line-height: 1.5 !important;
}

/* 上传按钮样式 */
.upload-btn {
  background: var(--color-button-background-transparent);
  color: white;
  padding: 8px 16px;
  border-radius: 6px;
  transition: all 0.3s ease;
  position: relative;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
}

.upload-btn:hover {
  background: rgba(24, 28, 36, 1);
  border-color: #00f2fe;
}

/* 图标容器 */
.upload-icon-wrapper {
  position: relative;
  width: 26px;
  height: 26px;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 调整按钮间距 */
.action-buttons {
  display: flex;
  align-items: center;
  gap: 20px;
}

.action-buttons .upload-text{
  width: 130px;
}

.music-area{
    display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100px;
  height: 20px;
  opacity: 1;
}







.ratio-block {
  margin: 30px 30px 10px 30px;
}

.ratio-icon-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.ratio-icon {
  display: block;
  font-size: 24px;
  margin-bottom: 8px;
}

.ratio-label {
  display: block;
  font-size: 14px;
  color: #fff;
}

.resolution-block {
  opacity: 1;
  margin: 20px 30px;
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
  padding: 0px;
  background: transparent !important; /* 容器背景透明 */
  margin: 0 auto;
  color: white;
}

.input-area {
  width: 100%;
  padding: 10px;
  border: 1px solid;
  box-sizing: border-box;
  border-radius: 8px;
  border-image: linear-gradient(90deg, #fc00ff 0%, #0ad2df 100%) 1;
  background: rgba(24, 28, 36, 0.7); /* 半透明背景 */
}

.input-header {
  margin-bottom: 20px;
}

.idea-input {
  width: 100%;
  height: 20px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: none;
  color: var(--color-text-title);
  font-size: 14px;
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
  .tag {
    width: 120px;
    height: 48px;
    border-radius: 6px;
    background: var(--color-button-background-transparent);
    font-size: 14px;
    color: var(--color-text-title);
  }
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 20px;
}

.action-buttons .ai-btn {
  width: 100px;
  height: 29px;
  opacity: 1;
  background: linear-gradient(90deg, rgba(146, 254, 157, 1) 0%, rgba(0, 201, 255, 1) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-size: 20px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 28.96px;
  color: rgba(146, 254, 157, 1);
  text-align: left;
  vertical-align: top;
}

.action-buttons .ai-btn:hover {
  cursor: pointer;
  opacity: 0.8;
}

.action-buttons .coin-btn {
  width: 70px;
  height: 29px;
  opacity: 1;
  background: rgba(26, 238, 243, 1);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-fill-color: transparent;
  font-size: 20px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 28.96px;
  color: rgba(26, 238, 243, 1);
  text-align: left;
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
  font-size: 20px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 28.96px;
}

.char-counter {
  display: none ;
  color: var(--color-text-title);
  font-size: 20px;
}

.input-box {
  display: flex;
  flex-direction: column;
}

.upload-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 110px;
  height: 147px;
  opacity: 1;
  border-radius: 1.19px;
  background: rgba(24, 28, 36, 1);
  margin: 15px;
  border: 1px solid;
  box-sizing: border-box;
  border-image: linear-gradient(90deg, rgba(252, 0, 255, 1) 0%, rgba(10, 210, 223, 1) 100%) 1;
}

.upload-area:hover {
  border-color: #00f2fe;
}

.input-upload {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  margin-bottom: 5px; /* 添加间距 */
}

.music-idea-text {
  opacity: 1;
  font-size: 16px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 23.17px;
}

.upload-text {
  width: 64px;
  height: 24px;
  opacity: 1;
  font-size: 16px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 23.17px;
  background: linear-gradient(90deg, rgba(0, 219, 222, 1) 0%, rgba(252, 0, 255, 1) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-align: center;
  vertical-align: top;
}

.upload-area .plus, .digital-upload-card .plus {
  opacity: 1;
  font-size: 48px;
  background: linear-gradient(90deg, rgba(0, 219, 222, 1) 0%, rgba(252, 0, 255, 1) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
</style>