<template>
  <div class="prompt-guide-modal" v-if="visible">
    <div class="modal-overlay" @click="closeModal"></div>
    <div class="modal-content">
      <!-- 头部 -->
      <div class="modal-header">
        <h3><SvgIcon name="aiecommerce-guide" />提示词向导</h3>
        <button class="close-btn" @click="closeModal">×</button>
      </div>

      <!-- 步骤导航 -->
      <div class="step-navigation">
        <div class="step-item" :class="{ active: currentStep === 1 }" @click="goToStep(1)">
          <span class="step-number">1</span>
          <span class="step-title">核心信息</span>
        </div>
        <div class="step-arrow" :class="{ active: currentStep > 1 }">→</div>
        <div
          class="step-item"
          :class="{ active: currentStep === 2, completed: currentStep > 2 }"
          @click="goToStep(2)"
        >
          <span class="step-number">2</span>
          <span class="step-title">提示词</span>
        </div>
      </div>

      <!-- 内容区域 -->
      <div class="content-area">
        <LoadingOverlay :visible="loading" />
        <!-- 第一步：核心信息 -->
        <div v-if="currentStep === 1 && !loading" class="step-content">
          <p>核心信息</p>
          <div class="form-grid">
            <!-- 产品名称 -->
            <div class="form-group">
              <label>产品名称</label>
              <el-input v-model="formData.productName" type="text" placeholder="请输入产品名称" />
            </div>

            <!-- 产品类目 -->
            <div class="form-group">
              <label>产品类目</label>
              <el-input
                v-model="formData.productCategory"
                type="text"
                placeholder="请输入产品类目"
              />
            </div>

            <!-- 目标人群 -->
            <div class="form-group">
              <label>目标人群</label>
              <el-input
                v-model="formData.targetAudience"
                type="text"
                placeholder="请输入目标人群"
              />
            </div>

            <!-- 核心卖点 -->
            <div class="form-group">
              <label>核心卖点</label>
              <el-input
                v-model="formData.sellingPoints"
                type="textarea"
                :rows="3"
                placeholder="请输入核心卖点"
              ></el-input>
            </div>

            <!-- 使用场景 -->
            <div class="form-group">
              <label>使用场景</label>
              <el-input
                v-model="formData.useScene"
                type="textarea"
                :rows="3"
                placeholder="请输入使用场景"
              ></el-input>
            </div>

            <!-- 产品XX -->
            <div class="form-group">
              <label>品牌定位</label>
              <el-input
                v-model="formData.other"
                type="textarea"
                :rows="3"
                placeholder="请输入品牌定位"
              />
            </div>

            <!-- 销售投放地区 -->
            <div class="form-group">
              <label>销售投放地区</label>
              <el-select v-model="formData.salesRegion" class="form-select">
                <el-option value="">请选择地区</el-option>
                <el-option v-for="item in enums.sellArea" :value="item">{{ item }}</el-option>
              </el-select>
            </div>

            <!-- 视频语言 -->
            <div class="form-group">
              <label>视频语言</label>
              <el-select v-model="formData.videoLanguage" class="form-select">
                <el-option value="">请选择语言</el-option>
                <el-option v-for="item in enums.videoLanguage" :value="item">{{ item }}</el-option>
              </el-select>
            </div>

            <!-- 视频类型 -->
            <div class="form-group">
              <label>视频类型</label>
              <el-select v-model="formData.videoType" class="form-select">
                <el-option value="">请选择类型</el-option>
                <el-option v-for="item in enums.videoGoal" :value="item">{{ item }}</el-option>
              </el-select>
            </div>
          </div>

          <!-- 底部按钮 -->
          <div class="step-actions">
            <button class="btn btn-primary" @click="nextStep">下一步</button>
          </div>
        </div>

        <!-- 第二步：提示词 -->
        <div class="step-content" v-else-if="currentStep === 2">
          <div class="title">
            <p><SvgIcon name="aiecommerce-recommend" />推荐方案</p>
            <p @click="getStep2"><SvgIcon name="aiecommerce-refresh" />换一换</p>
          </div>
          <!-- 骨架屏加载状态 -->
          <div v-if="secondLoading" class="skeleton-loader">
            <div class="skeleton-prompt-list">
              <div class="skeleton-prompt-card" v-for="i in 3" :key="i">
                <div class="skeleton-prompt-header">
                  <div class="skeleton-title"></div>
                </div>
                <div class="skeleton-prompt-content">
                  <div class="skeleton-text-line"></div>
                  <div class="skeleton-text-line short"></div>
                  <div class="skeleton-text-line"></div>
                  <div class="skeleton-text-line"></div>
                  <div class="skeleton-text-line"></div>
                  <div class="skeleton-steps">
                    <div class="skeleton-step" v-for="j in 4" :key="j">
                      <div class="skeleton-step-number"></div>
                      <div class="skeleton-step-text"></div>
                    </div>
                  </div>
                </div>
                <div class="skeleton-prompt-footer">
                  <div class="skeleton-button"></div>
                </div>
              </div>
            </div>
          </div>
          <div class="prompt-list" v-if="!secondLoading">
            <div v-for="(prompt, index) in prompts" :key="index" class="prompt-card">
              <div class="prompt-content">
                <div class="prompt-header">
                  <h4>{{ prompt.title }}</h4>
                </div>
                <div class="prompt-body">
                  <div class="prompt-field" v-for="item in prompt.fields" :key="item">
                    <label>{{ item.label }}</label>
                    <div>{{ item.value }}</div>
                  </div>
                  <!-- <p class="prompt-text">{{ prompt.content }}</p> -->
                </div>
              </div>
              <div class="prompt-footer">
                <button class="btn btn-small btn-primary" @click="selectPrompt(prompt.content)">
                  选择此方案
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import SvgIcon from '../SvgIcon.vue'
import LoadingOverlay from '@/components/common/LoadingOverlay.vue'
import { ElMessage } from 'element-plus'
import { getCoreInfo, getEnum, getPromptList } from '@/api/ecommerce'
const loading = ref(true)
const secondLoading = ref(true)
// 定义数据类型
interface Prompt {
  title: string
  fields: { name: string; label: string; value: string }[]
}

// 组件属性
const props = defineProps<{
  visible: boolean
  url: string
}>()
let formData = ref({
  productName: '',
  productCategory: '',
  targetAudience: '',
  sellingPoints: '',
  useScene: '',
  other: '',
  salesRegion: '',
  videoLanguage: '',
  videoType: ''
})
const getCore = async () => {
  const { info } = await getCoreInfo({ refImg: props.url })
  formData.value = { ...formData.value, ...info }
  loading.value = false
}
const enums = reactive({
  sellArea: [],
  videoLanguage: [],
  videoGoal: []
})
const getSelectEmum = async () => {
  const { info } = await getEnum()
  const { sellArea, videoLanguage, videoGoal } = info
  enums.sellArea = sellArea
  enums.videoLanguage = videoLanguage
  enums.videoGoal = videoGoal
  if (!formData.value.salesRegion && sellArea?.length) formData.value.salesRegion = sellArea[0]
  if (!formData.value.videoLanguage && videoLanguage?.length)
    formData.value.videoLanguage = videoLanguage[0]
  if (!formData.value.videoType && videoGoal?.length) formData.value.videoType = videoGoal[0]
}
watch(
  () => props.visible,
  visible => {
    if (visible) {
      loading.value = true
      getSelectEmum()
      getCore()
    } else {
      prompts.value = []
      secondLoading.value = true
    }
    currentStep.value = 1
  }
)

// 组件事件
const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'confirm', content: string | null): void
}>()

// 状态管理
const currentStep = ref(1)

// 提示词数据
const prompts: Prompt[] = reactive([
  {
    title: '阳光明媚的自家小院',
    textContent: '',
    fields: [
      {
        name: 'subject',
        label: '主体',
        value: '智能扫地机器人智能扫地机器人智能扫地机器人智能扫地机器人'
      },
      {
        name: 'lighting',
        label: '光影与氛围',
        value: '智能扫地机器人'
      },
      {
        name: 'camera',
        label: '镜头',
        value: '智能扫地机器人'
      },
      {
        name: 'action',
        label: '动作与行为',
        value: '智能扫地机器人'
      }
    ]
  },
  {
    title: '阳光明媚的自家小院',
    textContent: '',
    fields: [
      {
        name: 'subject',
        label: '主体',
        value: '智能扫地机器人'
      },
      {
        name: 'lighting',
        label: '光影与氛围',
        value: '智能扫地机器人'
      },
      {
        name: 'camera',
        label: '镜头',
        value: '智能扫地机器人'
      },
      {
        name: 'action',
        label: '动作与行为',
        value: '智能扫地机器人'
      }
    ]
  },
  {
    title: '阳光明媚的自家小院',
    textContent: '',
    fields: [
      {
        name: 'subject',
        label: '主体',
        value: '智能扫地机器人'
      },
      {
        name: 'lighting',
        label: '光影与氛围',
        value: '智能扫地机器人'
      },
      {
        name: 'camera',
        label: '镜头',
        value: '智能扫地机器人'
      },
      {
        name: 'action',
        label: '动作与行为',
        value:
          '1.角色坐在阳台小桌旁，笑容灿烂地对着镜头打招呼。2.她拿起一瓶梅见青梅酒，展示精致的瓶身，并用手轻轻摩挲瓶身，仿佛在感受质感。3.她将酒倒入一个透明玻璃杯中，展示酒液的清澈和自然的颜色，同时轻嗅酒香，露出享受的表情.4.她小酌一口，闭眼品味，然后满足地发出“嗯~”的声音点头表示喜欢，并轻声赞叹青梅原味的清爽。'
      }
    ]
  }
])

// 方法
const closeModal = () => {
  resetForm()
  loading.value = true
  emit('update:visible', false)
}

const goToStep = (step: number) => {
  if (step === 1 && currentStep.value !== 1) {
    // 如果从第二步返回第一步，需要重置表单
    // resetForm()
    currentStep.value = step
  } else {
    nextStep()
  }
}

const nextStep = () => {
  if (currentStep.value === 1) {
    // 验证表单数据
    if (!formData.value.productName || !formData.value.productCategory) {
      ElMessage.error('请填写必填项')
      return
    }
    currentStep.value = 2
    getStep2()
  }
}

const getStep2 = async () => {
  secondLoading.value = true
  const { info } = await getPromptList({ ...formData.value })
  // 将info转成prompts格式
  info.forEach((item, idx) => {
    prompts[idx].title = item.scene
    prompts[idx].content = item.textContent
    for (const key in item) {
      if (key !== 'scene') {
        for (const field of prompts[idx].fields) {
          field.value = item[field.name]
        }
      }
    }
  })
  secondLoading.value = false
}

const prevStep = () => {
  currentStep.value = 1
}

const resetForm = () => {
  formData.value = {
    productName: '',
    productCategory: '',
    targetAudience: '',
    sellingPoints: '',
    useScene: '',
    other: '',
    salesRegion: '',
    videoLanguage: '',
    videoType: ''
  }
}

const selectPrompt = (content: string) => {
  if (content) emit('confirm', content)
}
</script>

<style scoped lang="scss">
.prompt-guide-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(1px);
  cursor: pointer;
}

.modal-content {
  z-index: 1;
  background: #212121;
  border-radius: 12px;
  width: 80%;
  max-width: 1280px;
  height: 700px;
  overflow-y: auto;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
}

.modal-header {
  padding: 12px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  h3 {
    display: flex;
    align-items: center;
  }
  svg {
    margin-right: 8px;
  }
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: var(--color-text-primary);
  &:hover {
    opacity: 0.8;
  }
}

.step-navigation {
  display: flex;
  justify-content: center;
  align-items: center;
  padding-bottom: 12px;
}

.step-item {
  display: flex;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s ease;

  &.active {
    border-color: var(--color-button-background-linear-green1);
    .step-number {
      background: var(--color-button-background-transparent);
      color: var(--color-button-background-linear-green1);
    }
    .step-title {
      color: var(--color-button-background-linear-green1);
    }
  }
  &:hover {
    background: rgba(0, 0, 0, 0.2);
  }
}

.step-number {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--color-button-background-transparent);
  font-size: 14px;
  color: var(--color-text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.step-title {
  font-size: 18px;
  color: var(--color-text-primary);
}

.step-arrow {
  margin: 0 16px;
  font-size: 18px;
  color: #ccc;
  transition: all 0.3s ease;

  &.active {
    color: var(--color-button-background-linear-green1);
  }
}

.content-area {
  margin: 0 74px;
  padding: 28px;
  overflow-y: auto;
  border: 2px solid var(--color-button-background-transparent);
  border-radius: 20px;
  margin-bottom: 20px;
  display: flex;
  height: 100%;
  position: relative;
  .loading-overlay {
    top: 0;
  }
  .step-content {
    display: flex;
    flex-direction: column;
    flex: 1;
    .title {
      display: flex;
      justify-content: space-between;
    }
  }
  p {
    display: flex;
    align-items: center;
    svg {
      margin-right: 8px;
    }
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 20px;
    &:last-child {
      cursor: pointer;
      font-size: 12px;
      &:hover {
        opacity: 0.8;
      }
    }
  }
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-size: 14px;
  margin-bottom: 8px;
  font-weight: 500;
}

.step-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.btn-primary {
  padding: 10px 20px;
  border: none;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
  min-height: 18px;
  background: var(--color-button-background-transparent);
  color: var(--color-text-primary);

  &:hover {
    opacity: 0.9;
  }
}

.btn-secondary {
  padding: 10px 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.btn-small {
  padding: 6px 12px;
  font-size: 12px;
}

.prompt-list {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  height: calc(100% - 36px);
}

/* 定义缩放动画关键帧 */
@keyframes scaleAnimation {
  0% {
    transform: scale(0.9);
  }
  100% {
    transform: scale(1);
  }
}
.prompt-card {
  flex: 1;
  background: var(--color-button-background-transparent);
  border-radius: 8px;
  padding: 16px;
  position: relative;
  font-size: 12px;
  height: 100%;
  animation: scaleAnimation 0.3s ease-in-out;
  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
  .prompt-content {
    height: calc(100% - 50px);
    overflow: hidden;
  }
}

.prompt-header {
  margin-bottom: 12px;
}

.prompt-header h4 {
  margin: 0;
  font-size: 14px;
}

.prompt-meta {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.tag {
  background: #e3f2fd;
  color: #1976d2;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.score {
  color: #666;
  font-size: 12px;
}

.prompt-body {
  margin-bottom: 16px;
  height: calc(100% - 44px);
  overflow: auto;
  .prompt-field {
    display: flex;
    align-items: start;
    gap: 12px;
    margin-bottom: 12px;
    label {
      flex: none;
      height: 20px;
      line-height: 20px;
      text-align: center;
      min-width: 60px;
      padding: 0 12px;
      border-radius: 50px;
      color: var(--color-button-background-linear-green1);
      border: 1px solid var(--color-button-background-linear-green1);
    }
  }
}

.prompt-text {
  margin: 0;
  line-height: 1.5;
  font-size: 14px;
}

.step-item {
  display: flex;
  align-content: center;
  justify-content: center;
  margin-bottom: 8px;
  width: 220px;
  height: 50px;
  border-radius: 10px;
  border: 1px solid var(--color-text-primary);
}

.step-number {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--color-button-background-transparent);
  color: var(--color-text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  margin-right: 8px;
}

.step-text {
  font-size: 14px;
}

.prompt-footer {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  align-items: center;
  position: absolute;
  bottom: 12px;
  left: 0;
  right: 0;
  padding: 12px;
  padding-bottom: 0;
  button {
    width: 100%;
    height: 40px;
  }
}

$skeleton-bg: linear-gradient(90deg, #525252 25%, #6a6a6a 50%, #525252 75%);
/* 骨架屏样式 */
.skeleton-loader {
  width: 100%;
}

.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.skeleton-form-group {
  display: flex;
  flex-direction: column;
}

.skeleton-label {
  height: 24px;
  background: $skeleton-bg;
  border-radius: 4px;
  margin-bottom: 8px;
  animation: skeleton-loading 1.5s infinite;
}

.skeleton-input {
  height: 40px;
  background: $skeleton-bg;
  border-radius: 8px;
  animation: skeleton-loading 1.5s infinite;
}

.skeleton-prompt-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.skeleton-prompt-card {
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 16px;
}

.skeleton-prompt-header {
  margin-bottom: 12px;
}

.skeleton-title {
  height: 30px;
  background: $skeleton-bg;
  border-radius: 4px;
  margin-bottom: 8px;
  animation: skeleton-loading 1.5s infinite;
  width: 100%;
}

.skeleton-prompt-content {
  margin-bottom: 16px;
}

.skeleton-text-line {
  height: 24px;
  background: $skeleton-bg;
  border-radius: 4px;
  margin-bottom: 8px;
  animation: skeleton-loading 1.5s infinite;

  &.short {
    width: 70%;
  }
}

.skeleton-steps {
  margin-top: 8px;
}

.skeleton-step {
  display: flex;
  margin-bottom: 8px;
}

.skeleton-step-number {
  width: 20px;
  height: 20px;
  background: $skeleton-bg;
  border-radius: 50%;
  margin-right: 8px;
  animation: skeleton-loading 1.5s infinite;
}

.skeleton-step-text {
  flex: 1;
  height: 24px;
  background: $skeleton-bg;
  border-radius: 4px;
  animation: skeleton-loading 1.5s infinite;
}

.skeleton-prompt-footer {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.skeleton-button {
  height: 36px;
  width: 100%;
  background: $skeleton-bg;
  border-radius: 8px;
  animation: skeleton-loading 1.5s infinite;
}

@keyframes skeleton-loading {
  0% {
    background-position: -200px 0;
  }
  100% {
    background-position: 200px 0;
  }
}
</style>
