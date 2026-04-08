<template>
  <div
    class="drama-idea-generate page-container"
    :class="isExpanded ? 'is-expanded' : 'is-collapsed'"
  >
    <div class="content">
      <LoadingOverlay :visible="loading" :text="'创作中...'" />
      <div class="detail">
        <div class="title-box">
          <div class="editable-field" v-if="isEditingNickname">
            &nbsp;&nbsp;<el-input
              ref="nicknameInput"
              v-model="dramaName"
              maxlength="20"
              show-word-limit
              @blur="updateNickname"
              @keyup.enter="updateNickname"
            />
          </div>
          <div class="editable-field" v-else>
            <span class="value">&nbsp;&nbsp;{{ dramaName }}</span>
            <el-icon class="edit-icon" @click="editNicknameField"><Edit /></el-icon>
          </div>
        </div>
        <div class="des-box">
          <div class="content-box">
            <!-- 剧情简介 -->
            <div class="content-item">
              <div class="content-wrapper">
                <textarea
                  v-model="plotSummary"
                  placeholder="请输入..."
                  @mouseup="handleTextSelect('plotSummary')"
                  @keyup="handleTextSelect('plotSummary')"
                  @blur="hideButtons"
                  @input="onPlotSummaryInput"
                  :disabled="route.query.generated === '1'"
                  class="content-textarea"
                  ref="plotSummaryRef"
                ></textarea>
              </div>
            </div>
          </div>
        </div>
        <el-button
          type="primary"
          :disabled="loading"
          @click="goToGenerate"
          class="btn generate create-btn right-handle-box"
        >
          下一步
        </el-button>
      </div>
    </div>
    <!-- AI对话助手 -->
    <AIChat
      ref="aiChatRef"
      title="恒星小助手"
      placeholder="去创作遇到困难，尝试给恒星AI发送消息吧！"
      :context="chatContext"
      @message-sent="handleMessageSent"
      @ai-replied="handleAIReplied"
      @expanded="handleExpanded"
      @collapsed="handleCollapsed"
      @use="handleUse"
    />
  </div>
</template>

<script lang="ts" setup>
import {
  onMounted,
  onUnmounted,
  onActivated,
  onDeactivated,
  ref,
  watch,
  reactive,
  nextTick,
  computed
} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePlotStore } from '@/store/plot'
import { createPlot, exportPlotOutline } from '@/api/plot'
import { getPlotById, updatePlot, createShot } from '@/api/movie'
import { ElMessage } from 'element-plus'
import AIChat from '@/components/AIChat.vue'
import LoadingOverlay from '@/components/common/LoadingOverlay.vue'
import { fromJSON } from 'postcss'
const aiChatRef = ref<InstanceType<typeof AIChat> | null>(null)
// 添加loading状态
const loading = ref(false)
// 表单数据
let ideaForm = reactive({
  type: '',
  handleType: 1,
  prompt: '',
  background: '',
  characters: '',
  keywords: ''
})

const generatedContent = ref('')
// 传递给AIChat组件的上下文
const chatContext = computed(() => ({
  historyId: historyId.value,
  scriptId: curId.value,
  type: ideaForm.type,
  handleType: ideaForm.handleType,
  prompt: ideaForm.prompt,
  background: ideaForm.background,
  characters: ideaForm.characters,
  keywords: ideaForm.keywords,
  generatedContent: generatedContent.value
}))

// 处理AI对话事件
const handleMessageSent = data => {
  console.log('用户发送消息:', data)
}

const handleAIReplied = data => {
  console.log('AI回复:', data)
}

const isExpanded = ref(false)
const handleCollapsed = () => {
  isExpanded.value = false
}

const handleExpanded = () => {
  isExpanded.value = true
}
// 添加用于保存选中文本位置信息的响应式变量
const selectedTextInfo = ref({
  start: 0,
  end: 0,
  textareaName: '' // 用于标识是哪个textarea
})

const handleUse = (record: any) => {
  const content = record.content

  // 获取对应textarea的引用
  let targetTextarea = null
  switch (selectedTextInfo.value.textareaName) {
    case 'plotSummary':
      targetTextarea = plotSummaryRef.value
      break
    default:
      return
  }

  if (targetTextarea) {
    // 获取对应的数据模型
    let targetModel = null
    switch (selectedTextInfo.value.textareaName) {
      case 'plotSummary':
        targetModel = plotSummary
        break
    }

    if (targetModel) {
      // 替换选中的文本
      const currentValue = targetModel.value
      const newValue =
        currentValue.substring(0, selectedTextInfo.value.start) +
        content +
        currentValue.substring(selectedTextInfo.value.end)

      // 更新数据模型
      targetModel.value = newValue

      // 更新选中文本的位置信息（因为插入了新内容）
      const newCursorPosition = selectedTextInfo.value.start + content.length
      selectedTextInfo.value = {
        ...selectedTextInfo.value,
        end: newCursorPosition
      }

      // 更新textarea中的光标位置
      nextTick(() => {
        targetTextarea.selectionStart = newCursorPosition
        targetTextarea.selectionEnd = newCursorPosition
      })

      // 隐藏按钮
      hideButtons()

      ElMessage.success('文本已替换')
    }
  }
}
const plot = ref({
  title: '剧本类型',
  selectedType: '',
  options: []
})
const category = ref({
  title: '类别',
  selectedType: '',
  options: []
})

// Textarea refs
const plotSummaryRef = ref<HTMLTextAreaElement | null>(null)

// Selection tracking
const activeTextarea = ref('')
const showSelectionButtons = ref(false)
const selectionTop = ref(0)
const selectionLeft = ref(0)

// Debounce timers
let plotSummaryDebounceTimer: number | null = null
const debounceDelay = 1000 // 1 second delay
const isEditingNickname = ref(false)
const editNickname = ref('')
const nicknameInput = ref(null)
const editNicknameField = () => {
  if (loading.value) return
  isEditingNickname.value = true
  editNickname.value = dramaName.value || ''
  nextTick(() => {
    nicknameInput.value.focus()
    // Move cursor to the end of text
    const input = nicknameInput.value.$el.querySelector('input')
    input.selectionStart = input.selectionEnd = editNickname.value.length
  })
}

const updateNickname = async () => {
  if (!dramaName.value) {
    const { info } = await getPlotById({ id: route.query.id })
    dramaName.value = info.title
  } else {
    updatePlotInfo()
  }
  isEditingNickname.value = false
}
const route = useRoute()
const router = useRouter()
const curCatregory = ref('')
const curId = ref('')
const historyId = ref('')

const updatePlotInfo = async () => {
  console.log('in updatePlotInfo')
  if (!curId.value) return // Don't update if there's no ID yet

  const params = {
    id: curId.value,
    title: dramaName.value,
    content: plotSummary.value
  }
  try {
    const data = await updatePlot(params)
    // ElMessage.success('修改成功')
  } catch (error) {
    console.log(error)
  }
}

// Handle plot summary input with debouncing
const onPlotSummaryInput = (event: Event) => {
  // Auto resize textarea
  const textarea = event.target as HTMLTextAreaElement
  // autoResizeTextarea(textarea)

  // Clear existing timer
  if (plotSummaryDebounceTimer) {
    clearTimeout(plotSummaryDebounceTimer)
  }

  // Set new timer
  plotSummaryDebounceTimer = window.setTimeout(() => {
    updatePlotInfo()
    // Reset timer reference after execution
    plotSummaryDebounceTimer = null
  }, debounceDelay)
}

// 跳转到下一个页面
const goToGenerate = async () => {
  const isGenerated = route.query.generated ? parseInt(route.query.generated) : 0
  let name = 'AIMovieRole'
  if (route.name === 'AIMovieScript') {
    name = 'AIMovieRole'
  } else if (route.name === 'AIAnimeScript') {
    name = 'AIAnimeRole'
  }
  if (!isGenerated) {
    // 调用生成分镜接口
    loading.value = true
    const { info } = await createShot({ id: curId.value })
    loading.value = false
    if (info)
      router.push({
        name: name,
        query: { id: curId.value, generated: 1, existed: 1, from: route.query.from }
      })
  } else {
    router.push({
      name: name,
      query: { id: curId.value, generated: 1, existed: 1, from: route.query.from }
    })
  }
}

// 修改开始创作方法，添加loading状态控制
const startCreation = async () => {
  try {
    // 显示loading状态
    loading.value = true

    ElMessage.success('重写中...')
    plotInfoParams.value.categoryId = plot.value.selectedType
    plotInfoParams.value.type = category.value.selectedType
    await getCharacterInfo()
  } catch (error) {
    console.error(error)
    ElMessage.error('重写失败')
  } finally {
    // 隐藏loading状态
    loading.value = false
  }
}

const download = async () => {
  const link = document.createElement('a')
  link.href = await exportPlotOutline({ id: curId.value })
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const getCharacterInfo = async () => {
  loading.value = true
  const formPayload = new FormData()
  if (plotFiles.value.length) {
    formPayload.append('file', plotFiles.value[0])
  }
  Object.entries(plotInfoParams.value).forEach(([key, value]) => {
    formPayload.append(key, value)
  })
  const data = await createPlot(formPayload)
  loading.value = false
  plotSummary.value = data.info.description
  plot.value.selectedType = data.info.categoryId
  curCatregory.value = data.info.type
  curId.value = data.info.id
  dramaName.value = data.info.title
  // 在数据更新后触发自动调整大小
  nextTick(() => {
    setTimeout(() => {
      autoResizeAll()
    }, 100)
  })
}

const getData = async () => {
  loading.value = true
  const { info } = await getPlotById({ id: route.query.id })
  loading.value = false
  if (info === null) return
  plotSummary.value = info.content
  curId.value = info.id
  dramaName.value = info.title
  // 在数据更新后触发自动调整大小
  nextTick(() => {
    setTimeout(() => {
      autoResizeAll()
    }, 100)
  })
}
const plotStore = usePlotStore()
const plotInfoParams = computed(() => plotStore.plotInfo)
const plotFiles = computed(() => plotStore.plotFiles)
onMounted(() => {
  console.log('组件挂载')
  if (route.query.id) {
    // 获取AI对话历史记录
    historyId.value = route.query.id
    //  获取剧本简介、人物小传、分集大纲
    getData()
  }
})
// 新增的变量和方法
const plotSummary = ref('')
const resetData = () => {
  plotSummary.value = ''
  plot.value.selectedType = ''
  curCatregory.value = ''
  curId.value = ''
  dramaName.value = ''
}
watch(
  () => plotInfoParams.value,
  newVal => {
    resetData()
    if (newVal.prompt || plotFiles.value.length > 0) {
      getCharacterInfo()
    }
  }
)
watch(
  () => route.query.id,
  newVal => {
    if (newVal) getData()
  }
)

onActivated(() => {
  console.log('组件被激活')
})

onDeactivated(() => {
  console.log('组件失活')
})

// Auto resize all textareas
const autoResizeAll = () => {
  autoResizeTextarea(plotSummaryRef.value)
}

// Auto resize textarea based on content
const autoResize = (event: Event) => {
  const textarea = event.target as HTMLTextAreaElement
  autoResizeTextarea(textarea)
}

// Auto resize textarea helper
const autoResizeTextarea = (textarea: HTMLTextAreaElement | null) => {
  if (textarea) {
    textarea.style.height = 'auto'
    textarea.style.height = textarea.scrollHeight + 'px'
  }
}

// TODO 通过上一个页面传过来
let dramaName = ref('')
const handleGetDramaName = (name: string) => {
  dramaName.value = name
}

// 智能操作方法 - 修改为接收textarea名称参数
const handleSmartModify = (textareaName: string) => {
  ideaForm.handleType = 1
  sendSelectedTextToAI(textareaName, '智能修饰')
}

const handleSmartExpand = (textareaName: string) => {
  ideaForm.handleType = 2
  sendSelectedTextToAI(textareaName, '智能扩写')
}

const handleSmartShorten = (textareaName: string) => {
  ideaForm.handleType = 3
  sendSelectedTextToAI(textareaName, '智能缩写')
}

// 发送选中文本到AIChat组件
const sendSelectedTextToAI = (textareaName: string, operation: string) => {
  const textarea = getActiveTextareaByName(textareaName)
  if (textarea) {
    const selectionStart = textarea.selectionStart
    const selectionEnd = textarea.selectionEnd
    const selectedText = textarea.value.substring(selectionStart, selectionEnd)
    ideaForm.prompt = selectedText
    if (!isExpanded.value) {
      aiChatRef.value.expand()
      isExpanded.value = true
    }

    nextTick(() => {
      if (aiChatRef.value && typeof aiChatRef.value.handleIntelligence === 'function') {
        aiChatRef.value.handleIntelligence()
      }
    })
  }
}

// 根据名称获取textarea元素
const getActiveTextareaByName = (name: string) => {
  switch (name) {
    case 'plotSummary':
      return plotSummaryRef.value
    default:
      return null
  }
}

// 处理文本选择事件
const handleTextSelect = (textareaName: string) => {
  activeTextarea.value = textareaName
  const textarea = getActiveTextarea()
  if (textarea) {
    const selectionStart = textarea.selectionStart
    const selectionEnd = textarea.selectionEnd
    // 保存选中文本的位置信息
    selectedTextInfo.value = {
      start: selectionStart,
      end: selectionEnd,
      textareaName: textareaName
    }
    // Only show buttons if text is selected
    if (selectionStart !== selectionEnd) {
      showSelectionButtons.value = true
      calculateButtonPosition(textarea)
    } else {
      showSelectionButtons.value = false
    }
  }
}

// 获取当前激活的textarea元素
const getActiveTextarea = () => {
  switch (activeTextarea.value) {
    case 'plotSummary':
      return plotSummaryRef.value
    default:
      return null
  }
}

// 计算按钮位置
const calculateButtonPosition = (textarea: HTMLTextAreaElement) => {
  const selectionEnd = textarea.selectionEnd
  const text = textarea.value.substring(0, selectionEnd)
  const lines = text.split('\n')
  const lineCount = lines.length
  const lastLine = lines[lineCount - 1]

  // Estimate position based on line count and last line length
  // In a real implementation, you might want to use a more precise method
  selectionTop.value = Math.max(10, lineCount * 20 - 10)
  selectionLeft.value = Math.max(50, lastLine.length * 8)
}

// 隐藏按钮
const hideButtons = async () => {
  if (!plotSummary.value) {
    const { info } = await getPlotById({ id: route.query.id })
    plotSummary.value = info.content
  }
  nextTick(() => {
    setTimeout(() => {
      autoResizeAll()
    }, 100)
  })
  // Use setTimeout to allow click events on buttons to register before hiding them
  setTimeout(() => {
    showSelectionButtons.value = false
    activeTextarea.value = ''
  }, 200)
}

// Clean up timers on component unmount
onUnmounted(() => {
  console.log('组件卸载')
  if (plotSummaryDebounceTimer) {
    clearTimeout(plotSummaryDebounceTimer)
  }
})
</script>

<style lang="scss" scoped>
.editable-field {
  display: flex;
  align-items: center;
  .value {
    color: var(--color-text-primary);
  }
  .el-icon {
    cursor: pointer;
    margin-left: 6px;
    color: var(--color-text-primary);
  }
  .el-input {
    width: auto;
    margin-right: 10px;
    background: none;
  }

  .el-textarea {
    width: 300px;
    background: none;
  }
  :deep(.el-input .el-input__count .el-input__count-inner) {
    background: none;
  }
  :deep(.el-textarea__inner) {
    background: none;
  }
  :deep(.el-textarea .el-input__count) {
    background: none !important;
  }
}
.create-btn {
  min-height: 40px;
  border-radius: 50px;
  background: var(--color-button-background-linear-green1);
}
.right-handle-box {
  display: flex;
  gap: 12px;
  position: fixed;
  right: 12px;
  top: 12px;
}
.base-select {
  width: auto;
  .header-row {
    margin-bottom: 0 !important;
  }
}
.is-expanded {
  width: calc(100% - 500px);
}
.is-collapsed {
  width: 100%;
}
.drama-idea-generate {
  height: 100%;
  .content {
    height: 100%;
    position: relative;
    .detail {
      height: 100%;
      font-size: 18px;
      .title-box {
        display: flex;
        position: absolute;
        top: -45px;
      }
      .title {
        display: flex;
        gap: 20px;
        align-items: center;
        margin-bottom: 0;
        .el-icon {
          margin-bottom: 25px;
        }
        .generate {
          margin-bottom: 25px;
        }
      }
    }
  }

  .des-box {
    position: relative;
    overflow: hidden;
    height: calc(100% - 70px);
    background: #1c1c1c;
    border-radius: 6px;
    box-shadow: inset 0 0 0 0.2px #cccccc;
    .content-box {
      height: 100%;
      overflow-y: auto;
    }
    .content-item {
      margin-bottom: 20px;
      .title {
        font-weight: bold;
        margin-bottom: 10px;
        color: var(--color-text-title);
      }
      .content-wrapper {
        overflow: hidden;
        height: 100%;
        position: relative;
        border: none;
        border-radius: 4px;
        padding: 12px;
        background-color: transparent;

        .content-textarea {
          color: var(--color-text-primary);
          width: 100%;
          min-height: 80px;
          background: none;
          border: none;
          resize: none; /* Disable manual resizing */
          outline: none;
          font-size: 14px;
          font-family: auto;
          line-height: 1.6;
          padding: 8px;
          margin: 0;
          border-radius: 4px;
          box-sizing: border-box; /* Include padding in width/height */

          &:focus {
            border-color: #409eff;
            outline: none;
          }
        }

        .smart-buttons {
          position: absolute;
          display: flex;
          align-items: center;
          justify-content: space-around;
          z-index: 10;
          background: #000000;
          width: 500px;
          height: 60px;
          padding: 4px 20px;
          border-radius: 6px;
          .el-button {
            border: none;
            background: none;
            color: var(--color-text-title);
            font-size: 18px;
            &:hover {
              color: var(--color-button-background-linear-green1);
            }
          }
        }
      }
    }

    .input-footer {
      position: absolute;
      bottom: 10px;
      right: 0;
      display: flex;
      gap: 20px;
      z-index: 1000;
      padding: 10px 20px;
      .tag {
        width: 140px;
        height: 48px;
        border-radius: 6px;
        background: var(--color-button-background-transparent);
        color: var(--color-button-background-linear-green1);
        font-size: 18px;
      }
    }
  }

  .textarea-container {
    display: flex;
    gap: 12px;
    > div {
      flex: 1;
      :deep(.custom-textarea-selector) {
        .header-row {
          margin: 16px 0;
        }
      }
    }
  }
}

.is-expanded {
  .des-box {
    .input-footer {
      right: 520px;
    }
  }
}
</style>
