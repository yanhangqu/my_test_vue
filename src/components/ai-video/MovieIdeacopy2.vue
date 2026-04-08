<template>
  <div class="drama-idea-container">
    <div class="main-content">
        <div class="tab-bar">
            <el-button :type="activeTab === 'video' ? 'primary' : 'default'" @click="activeTab = 'video'" class="tab-btn">视频生成</el-button>
            <el-button :type="activeTab === 'digital' ? 'primary' : 'default'" @click="activeTab = 'digital'" class="tab-btn">数字人生成</el-button>
            <el-button :type="activeTab === 'image' ? 'primary' : 'default'" @click="activeTab = 'image'" class="tab-btn">图片生成</el-button>
        </div>
        <div class="input-box" v-if="activeTab === 'video'">
            <div class="input-area">
                <div class="input-box">
                    <div class="input-upload">
                        <div class="upload-area" @click="uploadShot">
                            <span class="plus">+</span>
                            <span class="upload-text">上传镜头</span>
                        </div>
                        <textarea
                            v-model="dramaObj.prompt"
                            placeholder="请您输入您想要生成的视频内容"
                            :maxlength="maxChars"
                            @input="handleInput"
                            class="idea-input"
                        ></textarea>
                    </div>
                    <div class="input-footer">
                        <div class="tags">

                            <div class="ratio-popover-box">
                            <el-popover
                                popper-class="popper-ratio-popover"
                                placement="top-start"
                                :width="400"
                                :teleported="false"
                                trigger="click"
                            >
                                <template #reference>
                                <el-button size="small" type="primary" class="tag">
                                    {{ selectedRatio }}&nbsp;&nbsp;{{ selectedResolution.toUpperCase() }}
                                </el-button>
                                </template>
                                <div class="ratio-popover">
                                <div class="ratio-block">
                                    <span class="resolution-title">选择比例</span>
                                    <div class="ratio-options">
                                    <el-button
                                        v-for="ratio in ratios"
                                        :key="ratio.value"
                                        :type="selectedRatio === ratio.value ? 'primary' : 'default'"
                                        @click="selectedRatio = ratio.value"
                                        class="ratio-btn">
                                        <div class="ratio-icon-block">
                                        <span class="ratio-icon">{{ ratio.icon }}</span>
                                        <span class="ratio-label">{{ ratio.label }}</span>
                                        </div>
                                    </el-button>
                                    </div>
                                </div>
                                <div class="resolution-block">
                                    <span class="resolution-title">选择分辨率</span>
                                    <div class="resolution-options">
                                    <el-button
                                        v-for="res in resolutions"
                                        :key="res.value"
                                        :type="selectedResolution === res.value ? 'primary' : 'default'"
                                        @click="selectedResolution = res.value"
                                        class="resolution-btn"
                                    >
                                        {{ res.label }}
                                    </el-button>
                                    </div>
                                </div>
                                </div>
                            </el-popover>
                            </div>

                            <div class="duration-popover-box">
                            <el-popover
                                popper-class="popper-duration-popover"
                                placement="top-start"
                            
                                :teleported="false"
                                trigger="click"
                            >
                                <template #reference>
                                <el-button size="small" class="tag duration-tag">{{ selectedDuration }}s</el-button>
                                </template>
                                <div class="duration-popover">
                                <span class="duration-title">选择视频时长</span>
                                <div class="duration-options">
                                    <el-button
                                    v-for="duration in durations"
                                    :key="duration"
                                    :type="selectedDuration === duration ? 'primary' : 'default'"
                                    @click="selectedDuration = duration"
                                    class="duration-btn"
                                    >
                                    {{ duration }}s
                                    <span v-if="selectedDuration === duration" class="duration-check">√</span>
                                    </el-button>
                                </div>
                                </div>
                            </el-popover>
                            </div>
                            <div class="count-popover-box">
                            <el-popover
                                popper-class="popper-count-popover"
                                placement="top-start"
                                :teleported="false"
                                trigger="click"
                            >
                                <template #reference>
                                <el-button size="small" class="tag count-tag">{{ selectedCount }}个</el-button>
                                </template>
                                <div class="count-popover">
                                <div class="count-options">
                                    <el-button
                                    v-for="count in counts"
                                    :key="count"
                                    :type="selectedCount === count ? 'primary' : 'default'"
                                    @click="selectedCount = count"
                                    class="count-btn"
                                    >
                                    {{ count }}个
                                    <span v-if="selectedCount === count" class="count-check">√</span>
                                    </el-button>
                                </div>
                                </div>
                            </el-popover>
                            </div>
                        </div>
                        <div class="action-buttons">
                            <div class="char-counter">{{ currentChars }}/{{ maxChars }}</div>
                            <a class="ai-btn">AI对话</a>
                            <a class="coin-btn">XX星币</a>
                            <el-button type="primary" @click="startCreation" class="btn create-btn">
                            开始创作
                            </el-button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="input-box input-box-digital" v-else-if="activeTab === 'digital'">
            <div class="input-area">
                <div class="input-box">
                    <div class="input-upload input-upload-digital">
                        <div class="digital-upload-row">
                            <div class="digital-upload-card" @click="addRole">
                            <span class="plus">+</span>
                            <span class="upload-text">角色</span>
                            </div>
                            <div class="digital-upload-card" @click="addAudio">
                            <span class="plus">+</span>
                            <span class="upload-text">添加音频</span>
                            </div>
                        </div>
                        <textarea
                            v-model="dramaObj.prompt"
                            placeholder="暂不支持添加输入文字"
                            :maxlength="maxChars"
                            @input="handleInput"
                            class="idea-input"
                            disabled
                        ></textarea>
                    </div>
                    <div class="input-footer">
                        <div class="tags">
                            <!-- 修改为BaseSelect1组件 -->
                            <BaseSelect1
                              v-model:value="digitalMode.selectedType"
                              placement="top-start"
                              :options="digitalMode.options"
                              @change="handleModeChange"
                              class="digital-mode-select"
                              :modelValue="digitalMode.selectedType"
                            />
                        </div>
                        <div class="action-buttons">
                            <div class="char-counter">{{ currentChars }}/{{ maxChars }}</div>
                            <a class="ai-btn">AI对话</a>
                            <a class="coin-btn">XX星币</a>
                            <el-button type="primary" @click="startCreation" class="btn create-btn">
                            开始创作
                            </el-button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="input-box input-box-image" v-else-if="activeTab === 'image'">
            <div class="input-area">
                <div class="input-box">
                    <div class="input-upload">
                        <div class="upload-area" @click="uploaThumb">
                            <span class="plus">+</span>
                            <span class="upload-text">上传图片</span>
                        </div>
                        <textarea
                            v-model="dramaObj.prompt"
                            placeholder="请您输入您想要生成的图片内容"
                            :maxlength="maxChars"
                            @input="handleInput"
                            class="idea-input"
                        ></textarea>
                    </div>
                    <div class="input-footer">
                        <div class="tags">
                            <div class="count-popover-box">
                            <el-popover
                                popper-class="popper-count-popover"
                                placement="top-start"
                                :teleported="false"
                                trigger="click"
                            >
                                <template #reference>
                                <el-button size="small" class="tag count-tag">{{ selectedCount }}个</el-button>
                                </template>
                                <div class="count-popover">
                                <div class="count-options">
                                    <el-button
                                    v-for="count in counts"
                                    :key="count"
                                    :type="selectedCount === count ? 'primary' : 'default'"
                                    @click="selectedCount = count"
                                    class="count-btn"
                                    >
                                    {{ count }}个
                                    <span v-if="selectedCount === count" class="count-check">√</span>
                                    </el-button>
                                </div>
                                </div>
                            </el-popover>
                            </div>
                        </div>
                        <div class="action-buttons">
                            <div class="char-counter">{{ currentChars }}/{{ maxChars }}</div>
                            <a class="ai-btn">AI对话</a>
                            <a class="coin-btn">XX星币</a>
                            <el-button type="primary" @click="startCreation" class="btn create-btn">
                            开始创作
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
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

import BaseSelect1 from '@/components/common/BaseSelect1.vue'
import { usePlotStore } from '@/store/plot'
const plotStore = usePlotStore()
const onTypeChange = event => {
  plot.value.selectedType = event
  loadCategoryOptions()
}
const dramaObj = ref({
  imagine: 0,
  prompt: ''
})

const ratios = [
  { value: '1:1', label: '1:1', icon: '▭' },
  { value: '16:9', label: '16:9', icon: '▭' },
  { value: '9:16', label: '9:16', icon: '▯' },
  { value: '3:4', label: '3:4', icon: '▯' },
  { value: '4:3', label: '4:3', icon: '▭' }
]
const resolutions = [
  { value: '720p', label: '720P' },
  { value: '1080p', label: '1080P' }
]
const counts = [4, 3, 2, 1]
const selectedCount = ref(4)
const durations = [5, 10]
const selectedDuration = ref(5)

// 数字人模式选项
const digitalMode = ref({
  selectedType: 'normal', // ← 修改为默认选中“普通模式”
  options: [
    { value: 'normal', label: '普通模式' },
    { value: 'master', label: '大师模式' }
  ],
  
})

// 修改处理模式变化的函数
const handleModeChange = (mode: string) => {
  digitalMode.value.selectedType = mode
  ElMessage.info(`已切换到${mode === 'master' ? '大师模式' : '普通模式'}`)
}

const addRole = () => {
  ElMessage.info('添加角色功能待开发')
}
const addAudio = () => {
  ElMessage.info('添加音频功能待开发')
}
const selectedRatio = ref('16:9')
const selectedResolution = ref('720p')

const activeTab = ref('video')
const uploadShot = () => {
  ElMessage.info('上传镜头功能待开发')
}
const uploaThumb = () => {
  ElMessage.info('上传图片功能待开发')
}
const formatTooltip = (val: number) => {
  return val / 100
}
// 定义数据
const maxChars = 10000 // 最大字符数
const currentChars = computed(() => dramaObj.value.prompt.length)
const plot = ref({
  selectedType: '',
  options: []
})
const category = ref({
  selectedType: '',
  options: []
})



// 处理输入
const handleInput = () => {
  // 可以添加输入验证逻辑
}

// 处理文件上传
const handleFileUpload = () => {
  ElMessage.info('文件上传功能待实现')
}

const router = useRouter()
// 开始创作
const startCreation = () => {
  if (!dramaObj.value.prompt.trim()) {
    ElMessage.warning('请输入创意内容')
    return
  }

  const params = {
    categoryId: plot.value.selectedType,
    type: category.value.selectedType,
    ...dramaObj.value
  }
  plotStore.setPlotStyleInfo(params)
  router.push({ name: 'AIDaramGenerate' })
  ElMessage.success('开始创作中...')
  // 这里可以调用API进行创作
}

// 加载更多结果
const loadMoreResults = () => {
  ElMessage.info('加载更多结果功能待实现')
}
</script>

<style scoped>
/* 强制为 BaseSelect1 添加下拉箭头 */
.base-select1 .el-select__caret {
  display: flex;
  align-items: center;
  justify-content: center;
}

.base-select1 .el-select__caret::after {
  content: "▼";
  font-size: 12px;
  color: #fff;
  margin-left: 4px;
}
/* 修复数字人模式选择器宽度，确保显示完整文字 */
.digital-mode-select {
  width: 140px !important;
  min-width: 140px !important;
}

.digital-mode-select :deep(.el-select__selected) {
  white-space: nowrap;
  overflow: visible !important;
  text-overflow: clip;
}

/* 强制为 BaseSelect1 添加下拉箭头 */
.base-select1 .el-select__caret {
  display: flex;
  align-items: center;
  justify-content: center;
}

.base-select1 .el-select__caret::after {
  content: "▼";
  font-size: 12px;
  color: #fff;
  margin-left: 4px;
}
.digital-upload-row {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
}

.digital-upload-card {
  width: 75px;
  height: 100px;
  background: rgba(24, 28, 36, 1);
  border-radius: 8px;
  border: 1px solid;
  box-sizing: border-box;
  border-image: linear-gradient(90deg, rgba(252, 0, 255, 1) 0%, rgba(10, 210, 223, 1) 100%) 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 0.2s;
  margin: 0 0 0 15px;
}
.digital-upload-card:last-child{
    margin-left: 0;
}
.digital-upload-card:hover {
  border-color: #1aeeeb;
}

.digital-tip-text {
  color: #1aeeeb;
  font-size: 18px;
  margin-left: 16px;
  margin-bottom: 24px;
  margin-top: 8px;
  display: inline-block;
}

.digital-dropdown {
    width: 140px;
    height: 48px;
    opacity: 1;
    border-radius: 6px;
    background: rgba(255, 255, 255, 0.1);
}

.digital-mode-btn {
  width: 120px;
  height: 40px;
  border-radius: 8px;
  background: #232b3e;
  color: #fff;
  font-size: 16px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

:deep(.popper-count-popover) {
  background: rgba(8, 18, 29, 1) !important;
  border: 0.2px solid rgba(26, 238, 243, 1) !important;
  border-radius: 16px !important;
  box-shadow: none !important;
  padding: 10px 0 !important;
  width: 260px !important;
  min-width: 220px !important;
  opacity: 1 !important;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.count-popover {
  width: 100%;
}

.count-options {
  display: flex;
  flex-direction: column;
  gap: 0;
  width: 100%;
}

.count-btn {
  width: 240px;
  height: 60px;
  opacity: 1;
  border-radius: 6px;
  background: rgba(8, 18, 29, 1) !important;
  color: #fff;
  font-size: 18px;
  border: none;
}

.count-btn:first-child {
  margin-left: 10px;
}

.count-btn.el-button--primary {
  border-radius: 6px;
  background: rgba(24, 28, 36, 1) !important;
  color: #1aeeeb;
}

.count-check {
  position: absolute;
  right: 40px;
  color: #1aeeeb;
  font-size: 18px;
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
  font-size: 16px;
  color: #fff;
}

.resolution-block {
  opacity: 1;
  margin: 20px 30px;
}

:deep(.popper-duration-popover) {
  background: rgba(8, 18, 29, 1) !important;
  border: 0.2px solid rgba(26, 238, 243, 1) !important;
  border-radius: 16px !important;
  box-shadow: none !important;
  width: 260px !important;
  min-width: 220px !important;
  height: 210px !important;
  opacity: 1 !important;
}

.popper-duration-popover {
  background: rgba(8, 18, 29, 1) !important;
  border: 0.2px solid rgba(26, 238, 243, 1) !important;
  border-radius: 16px !important;
  box-shadow: none !important;
  width: 260px;
  height: 210px;
  opacity: 1;
  border-radius: 20px;
  background: rgba(8, 18, 29, 1);
  border: 0.2px solid rgba(26, 238, 243, 1);
}

.duration-title {
  font-size: 16px;
  color: #1aeeeb;
  margin-bottom: 12px;
  display: block;
}

.duration-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.duration-btn {
  width: 100%;
  height: 60px;
  opacity: 1;
  border-radius: 6px;
  background: rgba(8, 18, 29, 1);
  color: #fff;
  font-size: 18px;
  border: none;
  margin-bottom: 4px;
  display: flex;
  position: relative;
  padding-right: 32px; 
}

.duration-check {
  position: absolute;
  right: 30px;
  color: #1aeeeb;
  font-size: 18px;
}

.duration-btn.el-button--primary {
  background: rgba(24, 28, 36, 1);
  color: #1aeeeb;
}

.duration-options .el-button+.el-button {
  margin-left: auto;
}

.duration-tag {
  width: 60px;
  height: 32px;
  border-radius: 6px;
  background: #232b3e;
  color: #fff;
  font-size: 16px;
  border: none;
}

.resolution-title {
  width: 100px;
  height: 29px;
  opacity: 1;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0px;
  line-height: 28.96px;
  color: rgba(26, 238, 243, 1);
  text-align: left;
  font-size: 18px;
  margin-bottom: 12px;
  display: block;
}

.resolution-options {
  display: flex;
  gap: 0;
  margin-bottom: 0;
  background: none;
}

.resolution-btn {
  flex: 1;
  height: 30px;
  border-radius: 6px 0 0 6px;
  background: #232b3e;
  color: #fff;
  font-size: 12px;
  font-weight: 400;
  margin: 0;
  box-shadow: none;
}

.resolution-btn:last-child {
  border-radius: 0 6px 6px 0;
}

.resolution-btn.el-button--primary {
  background: #2c355e;
  color: #fff;
  border: none;
}

:deep(.popper-ratio-popover) {
  background: rgba(8, 18, 29, 1) !important;
  border-radius: 20px !important;
  box-shadow: none !important;
  opacity: 1 !important;
  width: 480px !important;
  height: 280px !important;
  padding: 0 !important; 
}

.ratio-popover {
  width: 480px;
  height: 280px;
  opacity: 1 !important;
  border: 0.2px solid rgba(26, 238, 243, 1);
  background: rgba(8, 18, 29, 1);
  border-radius: 20px !important;
  box-shadow: none !important;
}

.popper-ratio-popover {
  .ratio-title {
    font-size: 18px;
    color: #1aeeeb;
    margin-bottom: 12px;
    display: block;
  }
  
  .ratio-options {
    display: flex;
    gap: 16px;
    height: 100px;
    opacity: 1;
    border-radius: 10px;
    background: rgba(29, 40, 64, 1);
  }

  .ratio-btn {
    width: 60px;
    height: 90px;
    margin: 5px;
    opacity: 1;
    background: rgba(29, 40, 64, 1);
  }
  
  .ratio-btn.el-button--primary {
    background: rgba(44, 60, 94, 1);
    border: none;
  }
  
  .ratio-icon {
    display: block;
    width: 40px;
    height: 40px;
    opacity: 1;
  }
}

.drama-idea-container {
  position: relative;
  width: 100%;
  overflow: hidden;
}

.main-content {
  position: relative;
  z-index: 2;
  padding: 40px;
  padding-top: 10px;
  margin: 0 auto;
  color: white;
}

.input-area {
  height: 240px;
  background: #181c24;
  padding: 24px;
  margin-bottom: 20px;
  border: 1px solid;
  box-sizing: border-box;
  border-radius: 8px;
  border-image: linear-gradient(90deg, #fc00ff 0%, #0ad2df 100%) 1;
}

.input-header {
  margin-bottom: 20px;
}

.input-box {
  position: relative;
  textarea {
    resize: none;
  }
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
  padding-top: 16px;
}

.tags {
  display: flex;
  gap: 12px;
  .tag {
    width: 120px;
    height: 48px;
    border-radius: 6px;
    background: var(--color-button-background-transparent);
    font-size: 16px;
    color: var(--color-text-title);
  }
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 20px;
}

.action-buttons .ai-btn {
  width: 66px;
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

.action-buttons .coin-btn {
  width: 66px;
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
  width: 80px;
  height: 100px;
  opacity: 1;
  border-radius: 1.19px;
  background: rgba(24, 28, 36, 1);
  margin: 0 0 15px 15px;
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
  gap: 20px;
  align-items: flex-start;
  margin-bottom: 10px; /* 添加间距 */
}

.tab-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.tab-bar .tab-btn {
  width: 140px;
  height: 48px;
  opacity: 1;
  border-radius: 6px;
  border: 1px solid rgba(26, 238, 243, 1);
  background: transparent;
  color: #fff;
  font-size: 20px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 28.96px;
  margin-bottom: 10px;
}

.tab-bar .tab-btn.el-button--primary {
  background: linear-gradient(90deg, rgba(42,245,152,1) 0%, rgba(0,158,253,1) 100%);
  border: none;
  font-size: 20px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 28.96px;
  color: rgba(0, 0, 0, 1);
  text-align: left;
  vertical-align: top;
}


.upload-text {
  width: 64px;
  height: 24px;
  opacity: 1;
  font-size: 15px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 16px;
  background: linear-gradient(90deg, rgba(0, 219, 222, 1) 0%, rgba(252, 0, 255, 1) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-align: center;
  vertical-align: top;
}

.upload-area .plus, .digital-upload-card .plus {
  opacity: 1;
  font-size: 38px;
  background: linear-gradient(90deg, rgba(0, 219, 222, 1) 0%, rgba(252, 0, 255, 1) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
</style>