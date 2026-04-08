<template>
  <div
    class="drama-idea-generate page-container"
    :class="isExpanded ? 'is-expanded' : 'is-collapsed'"
  >
    <div class="content">
      <LoadingOverlay :visible="loading" :text="'创作中...'" />
      <div class="detail">
        <div style="display: flex">
          <div class="editable-field" v-if="isEditingNickname">
            <el-input
              ref="nicknameInput"
              v-model="dramaName"
              maxlength="20"
              :disabled="loading"
              show-word-limit
              @blur="updateNickname"
              @keyup.enter="updateNickname"
            />
          </div>
          <div class="editable-field" v-else>
            <span class="value">{{ dramaName }}</span>
            <el-icon class="edit-icon" @click="editNicknameField"><Edit /></el-icon>
          </div>
        </div>
        <div class="title">
          <BaseSelect
            v-model:title="plot.title"
            v-model:modelValue="plot.selectedType"
            :options="plot.options"
            @change="onTypeChange"
          />
          <BaseSelect
            v-model:title="category.title"
            v-model:modelValue="category.selectedType"
            :options="category.options"
            @change="onCategoryChange"
          />
        </div>

        <div class="des-box">
          <div class="content-box">
            <!-- 剧情简介 -->
            <div class="content-item">
              <div class="title">剧情简介</div>
              <div class="content-wrapper">
                <textarea
                  v-model="plotSummary"
                  placeholder="请输入剧情简介..."
                  @mouseup="handleTextSelect('plotSummary')"
                  @keyup="handleTextSelect('plotSummary')"
                  @blur="hideButtons('summary')"
                  @input="onPlotSummaryInput"
                  class="content-textarea"
                  ref="plotSummaryRef"
                ></textarea>
                <div
                  v-if="activeTextarea === 'plotSummary' && showSelectionButtons"
                  class="smart-buttons"
                  :style="{ top: selectionTop + 'px', left: selectionLeft + 'px' }"
                >
                  <el-button size="small" @click="() => handleSmartModify('plotSummary')"
                    >智能修饰</el-button
                  >
                  <el-button size="small" @click="() => handleSmartExpand('plotSummary')"
                    >智能扩写</el-button
                  >
                  <el-button size="small" @click="() => handleSmartShorten('plotSummary')"
                    >智能缩写</el-button
                  >
                </div>
              </div>
            </div>

            <!-- 人物小传 -->
            <div class="content-item">
              <div class="title">人物小传</div>
              <div class="content-wrapper">
                <textarea
                  v-model="characterBio"
                  placeholder="请输入人物小传..."
                  @mouseup="handleTextSelect('characterBio')"
                  @keyup="handleTextSelect('characterBio')"
                  @blur="hideButtons"
                  @input="onCharacterBioInput"
                  class="content-textarea"
                  ref="characterBioRef"
                ></textarea>
                <div
                  v-if="activeTextarea === 'characterBio' && showSelectionButtons"
                  class="smart-buttons"
                  :style="{ top: selectionTop + 'px', left: selectionLeft + 'px' }"
                >
                  <el-button size="small" @click="() => handleSmartModify('characterBio')"
                    >智能修饰</el-button
                  >
                  <el-button size="small" @click="() => handleSmartExpand('characterBio')"
                    >智能扩写</el-button
                  >
                  <el-button size="small" @click="() => handleSmartShorten('characterBio')"
                    >智能缩写</el-button
                  >
                </div>
              </div>
            </div>

            <!-- 分集大纲 -->
            <div class="content-item">
              <div class="title">分集大纲</div>
              <div class="content-wrapper">
                <textarea
                  v-model="episodeOutline"
                  placeholder="请输入分集大纲..."
                  @mouseup="handleTextSelect('episodeOutline')"
                  @keyup="handleTextSelect('episodeOutline')"
                  @blur="hideButtons"
                  @input="onEpisodeOutlineInput"
                  class="content-textarea"
                  ref="episodeOutlineRef"
                ></textarea>
                <div
                  v-if="activeTextarea === 'episodeOutline' && showSelectionButtons"
                  class="smart-buttons"
                  :style="{ top: selectionTop + 'px', left: selectionLeft + 'px' }"
                >
                  <el-button size="small" @click="() => handleSmartModify('episodeOutline')"
                    >智能修饰</el-button
                  >
                  <el-button size="small" @click="() => handleSmartExpand('episodeOutline')"
                    >智能扩写</el-button
                  >
                  <el-button size="small" @click="() => handleSmartShorten('episodeOutline')"
                    >智能缩写</el-button
                  >
                </div>
              </div>
            </div>
          </div>
          <div class="input-footer">
            <!-- 修改开始创作按钮，添加loading状态 -->
            <el-button
              size="small"
              type="primary"
              class="btn tag"
              @click="startRewrite"
              :loading="loading"
            >
              一键重写
            </el-button>
            <el-button size="small" type="primary" class="btn tag" @click="download"
              >一键下载</el-button
            >
          </div>
        </div>
        <el-button
          type="primary"
          @click="goToGenerate"
          :disabled="loading"
          class="btn generate create-btn right-handle-box"
        >
          生成剧本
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
import BaseSelect from '@/components/common/BaseSelect.vue'
import { useRoute, useRouter } from 'vue-router'
import { usePlotStore } from '@/store/plot'
import { createPlot, exportPlotOutline, updatePlot, getPlotInfo, rewritePlot } from '@/api/plot'
import { getPlotEnum } from '@/api/work'
import { ElMessage } from 'element-plus'
import AIChat from '@/components/AIChat.vue'
import LoadingOverlay from '@/components/common/LoadingOverlay.vue'
import { Loading } from '@element-plus/icons-vue'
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
    case 'characterBio':
      targetTextarea = characterBioRef.value
      break
    case 'episodeOutline':
      targetTextarea = episodeOutlineRef.value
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
      case 'characterBio':
        targetModel = characterBio
        break
      case 'episodeOutline':
        targetModel = episodeOutline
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
const characterBioRef = ref<HTMLTextAreaElement | null>(null)
const episodeOutlineRef = ref<HTMLTextAreaElement | null>(null)

// Selection tracking
const activeTextarea = ref('')
const showSelectionButtons = ref(false)
const selectionTop = ref(0)
const selectionLeft = ref(0)

// Debounce timers
let plotSummaryDebounceTimer: number | null = null
let characterBioDebounceTimer: number | null = null
let episodeOutlineDebounceTimer: number | null = null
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
    const { info } = await getPlotInfo({ id: route.query.id })
    dramaName.value = info.title
  } else {
    updatePlotInfo()
  }
  isEditingNickname.value = false
}
const route = useRoute()
const router = useRouter()
const onTypeChange = event => {
  plot.value.selectedType = event
  // Clear category selection when plot type changes
  category.value.selectedType = ''
  category.value.options = []
  loadCategoryOptions()
  updatePlotInfo()
}

const onCategoryChange = event => {
  category.value.selectedType = event
  updatePlotInfo()
}

// 获取剧本类型
const loadOptions = async () => {
  try {
    const data = await getPlotEnum({ type: 2 })
    const options = []
    const items = data.info
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      options.push({ value: item.id, label: item.title })
    }
    plot.value.options = options
  } catch (error) {
    console.log(error)
  }
}

const curCatregory = ref('')
const curId = ref('')
const historyId = ref('')
// 根据剧本类型获取类别
const loadCategoryOptions = async () => {
  // Only load categories if a plot type is selected
  if (!plot.value.selectedType) {
    category.value.options = []
    category.value.selectedType = ''
    return
  }

  try {
    const data = await getPlotEnum({ type: 2, parentId: plot.value.selectedType })
    const options = []
    const items = data.info
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      options.push({ value: item.id, label: item.title })
    }
    category.value.options = options
    // Only set default category if it exists in the new options
    if (curCatregory.value) {
      const categoryExists = options.some(option => option.value === curCatregory.value)
      if (categoryExists) {
        category.value.selectedType = curCatregory.value
      } else {
        category.value.selectedType = ''
      }
    }
  } catch (error) {
    console.log(error)
    category.value.options = []
    category.value.selectedType = ''
  }
}

const updatePlotInfo = async () => {
  console.log('in updatePlotInfo')
  if (!curId.value) return // Don't update if there's no ID yet

  const params = {
    id: curId.value,
    categoryId: plot.value.selectedType,
    type: category.value.selectedType,
    title: dramaName.value,
    description: plotSummary.value,
    outline: episodeOutline.value,
    charb: characterBio.value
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

// Handle character bio input with debouncing
const onCharacterBioInput = (event: Event) => {
  // Auto resize textarea
  const textarea = event.target as HTMLTextAreaElement
  // autoResizeTextarea(textarea)

  // Clear existing timer
  if (characterBioDebounceTimer) {
    clearTimeout(characterBioDebounceTimer)
  }

  // Set new timer
  characterBioDebounceTimer = window.setTimeout(() => {
    updatePlotInfo()
    // Reset timer reference after execution
    characterBioDebounceTimer = null
  }, debounceDelay)
}

// Handle episode outline input with debouncing
const onEpisodeOutlineInput = (event: Event) => {
  // Auto resize textarea
  const textarea = event.target as HTMLTextAreaElement
  // autoResizeTextarea(textarea)
  // Clear existing timer
  if (episodeOutlineDebounceTimer) {
    clearTimeout(episodeOutlineDebounceTimer)
  }
  // Set new timer
  episodeOutlineDebounceTimer = window.setTimeout(() => {
    updatePlotInfo()
    // Reset timer reference after execution
    episodeOutlineDebounceTimer = null
  }, debounceDelay)
}

// 跳转到下一个页面
const goToGenerate = () => {
  router.push({ name: 'ScriptGenerate', query: { id: curId.value } })
}

// 修改开始创作方法，添加loading状态控制
const startRewrite = async () => {
  try {
    // 显示loading状态
    loading.value = true
    ElMessage.success('重写中...')
    const data = await rewritePlot({ id: route.query.id || curId.value })
    loading.value = false
    plotSummary.value = data.info.description
    characterBio.value = data.info.charb
    episodeOutline.value = data.info.outline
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
  const currentId = route.query.id
  try {
    const data = await createPlot(formPayload)
    if (currentId !== route.query.id) {
      return
    }
    router.push({ name: 'AIDaramGenerate', query: { id: data.info.id } })
    plotSummary.value = data.info.description
    characterBio.value = data.info.charb
    episodeOutline.value = data.info.outline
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
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const getData = async () => {
  loading.value = true
  const { info } = await getPlotInfo({ id: route.query.id })
  loading.value = false
  if (info === null) return
  plotSummary.value = info.description
  characterBio.value = info.charb
  episodeOutline.value = info.outline
  plot.value.selectedType = info.categoryId
  category.value.selectedType = info.type
  curCatregory.value = info.type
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
  loadOptions()
  if (plotInfoParams.value.prompt || plotFiles.value.length > 0) {
    getCharacterInfo()
  }
  if (route.query.id) {
    // 获取AI对话历史记录
    historyId.value = route.query.id
    //  获取剧本简介、人物小传、分集大纲
    getData()
  }
})

const resetData = () => {
  plotSummary.value = ''
  characterBio.value = ''
  episodeOutline.value = ''
  plot.value.selectedType = ''
  category.value.selectedType = ''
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
  autoResizeTextarea(characterBioRef.value)
  autoResizeTextarea(episodeOutlineRef.value)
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

// TODO 通过上一个页面传过来

// 新增的变量和方法
const plotSummary = ref('')
const characterBio = ref('')
const episodeOutline = ref('')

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
    case 'characterBio':
      return characterBioRef.value
    case 'episodeOutline':
      return episodeOutlineRef.value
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
    case 'characterBio':
      return characterBioRef.value
    case 'episodeOutline':
      return episodeOutlineRef.value
    default:
      return null
  }
}

// 计算按钮位置
const getActualLastLine = textarea => {
  const selectionEnd = textarea.selectionEnd
  const textUpToCursor = textarea.value.substring(0, selectionEnd)

  // Get textarea dimensions and styling
  const computedStyle = window.getComputedStyle(textarea)
  const textareaWidth =
    textarea.clientWidth -
    parseInt(computedStyle.paddingLeft) -
    parseInt(computedStyle.paddingRight)

  const font = `${computedStyle.fontSize} ${computedStyle.fontFamily}`
  const ctx = document.createElement('canvas').getContext('2d')
  ctx.font = font
  const avgCharWidth = ctx.measureText('m').width

  // Estimate characters per line
  const charsPerLine = Math.floor(textareaWidth / avgCharWidth)

  // Split by actual newlines first
  const hardLines = textUpToCursor.split('\n')
  const lastHardLine = hardLines[hardLines.length - 1]

  // If last line is longer than charsPerLine, it wraps
  if (lastHardLine.length > charsPerLine) {
    const wrappedLines = Math.ceil(lastHardLine.length / charsPerLine)
    const charsInLastWrappedLine = lastHardLine.length % charsPerLine || charsPerLine
    return lastHardLine.substring(lastHardLine.length - charsInLastWrappedLine)
  }

  return lastHardLine
}

const calculateButtonPosition = (textarea, index, type) => {
  const selectionEnd = textarea.selectionEnd
  const textUpToCursor = textarea.value.substring(0, selectionEnd)
  const hardLines = textUpToCursor.split('\n')

  // Get actual last visible line
  const actualLastLine = getActualLastLine(textarea)

  // Calculate line count including wrapped lines
  let totalLines = 0
  const computedStyle = window.getComputedStyle(textarea)
  const textareaWidth =
    textarea.clientWidth -
    parseInt(computedStyle.paddingLeft) -
    parseInt(computedStyle.paddingRight)

  const font = `${computedStyle.fontSize} ${computedStyle.fontFamily}`
  const ctx = document.createElement('canvas').getContext('2d')
  ctx.font = font
  const avgCharWidth = ctx.measureText('m').width
  const charsPerLine = Math.floor(textareaWidth / avgCharWidth)

  for (let i = 0; i < hardLines.length - 1; i++) {
    totalLines += Math.ceil(hardLines[i].length / charsPerLine) || 1
  }

  // Add lines for the last hard line
  totalLines += Math.ceil(hardLines[hardLines.length - 1].length / charsPerLine) || 1

  const lineHeight = parseInt(computedStyle.lineHeight) || parseInt(computedStyle.fontSize) * 1.2
  const paddingTop = parseInt(computedStyle.paddingTop)

  selectionTop.value = Math.max(50, (totalLines - 1) * lineHeight + paddingTop + 12)
  selectionLeft.value = Math.max(
    50,
    actualLastLine.length * avgCharWidth > 1200 ? 1200 : actualLastLine.length * avgCharWidth
  )
}

// 隐藏按钮
const hideButtons = async (type?: string) => {
  if (type === 'summary') {
    if (!plotSummary.value) {
      const { info } = await getPlotInfo({ id: route.query.id })
      plotSummary.value = info.description
    }
  }
  // Use setTimeout to allow click events on buttons to register before hiding them
  setTimeout(() => {
    showSelectionButtons.value = false
    activeTextarea.value = ''
  }, 200)
}

// Clean up timers on component unmount
onUnmounted(() => {
  plotStore.clear()
  console.log('组件卸载')
  if (plotSummaryDebounceTimer) {
    clearTimeout(plotSummaryDebounceTimer)
  }
  if (characterBioDebounceTimer) {
    clearTimeout(characterBioDebounceTimer)
  }
  if (episodeOutlineDebounceTimer) {
    clearTimeout(episodeOutlineDebounceTimer)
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
      .title {
        margin-top: 24px;
        display: flex;
        gap: 20px;
        align-items: center;
      }
    }
  }

  .des-box {
    position: relative;
    overflow: hidden;
    height: calc(100% - 126px);
    background: #1c1c1c;
    border-radius: 6px;
    margin-bottom: 12px;
    padding: 20px;
    box-shadow: inset 0 0 0 0.2px #cccccc;
    .content-box {
      height: calc(100% - 60px);
      overflow-y: auto;
    }
    .content-item {
      margin-bottom: 12px;
      .title {
        margin-top: 0;
        font-weight: bold;
        margin-bottom: 6px;
        color: var(--color-text-title);
      }
      .content-wrapper {
        position: relative;
        border: none;
        border-radius: 4px;
        background-color: transparent;

        .content-textarea {
          color: var(--color-text-primary);
          width: 100%;
          min-height: 80px;
          background: none;
          border: none;
          resize: none; /* Disable manual resizing */
          outline: none;
          font-size: 16px;
          font-family: auto;
          line-height: 1.6;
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
      z-index: 1;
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
