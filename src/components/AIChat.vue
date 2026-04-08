<template>
  <div class="ai-chat-container">
    <!-- 展开/收起按钮 -->
    <div class="chat-toggle" @click="toggleChat">
      <div class="toggle-button" :class="{ expanded: isExpanded }">
        <div class="ai-avatar">
          <SvgIcon name="aidialog-collapse" />
          <!-- <el-icon><ChatDotRound /></el-icon> -->
        </div>
        <span class="toggle-text">AI对话</span>
      </div>
    </div>

    <!-- AI对话面板 -->
    <transition name="chat-slide">
      <div v-if="isExpanded" class="chat-panel">
        <!-- 顶部标题栏 -->
        <div class="chat-header">
          <div class="header-content title-box">
            <h3>AI对话</h3>
            <div>
              <div class="svg-box" @click="clearChat"><SvgIcon name="aidialog-delete" /></div>
              <div class="svg-box" @click="toggleChat"><SvgIcon name="aidialog-expand" /></div>
            </div>
          </div>
          <div class="header-content">
            <div class="ai-info">
              <div class="ai-avatar-large">
                <SvgIcon name="aidialog-avatar" />
              </div>
              <div class="ai-title">
                <h3>{{ title }}</h3>
                <p class="ai-subtitle">我可以解决您剧本修改的问题，请把您的任务交给我吧～</p>
              </div>
            </div>
          </div>
        </div>

        <!-- 对话内容区 -->
        <div class="chat-body">
          <!-- 消息列表 -->
          <div class="message-list" ref="messageList">
            <div v-for="message in messages" :key="message.id">
              <div
                class="chat-item"
                v-if="message.type === 'record' || message.type === 'rewrite'"
                @mouseenter="hoveredMessageId = message.id"
                @mouseleave="hoveredMessageId = null"
              >
                <div class="title">
                  <span>{{ message.type === 'rewrite' ? '改写记录' : '扩写记录' }}</span
                  ><SvgIcon
                    name="aidialog-delete"
                    v-if="hoveredMessageId === message.id"
                    @click="deleteRecord(message.id)"
                  />
                </div>
                <div class="des">{{ message.content }}</div>
                <div
                  class="handle-box"
                  :class="{ 'border-top-none': showRewriteInput }"
                  v-if="isLastRecord(message)"
                >
                  <span @click="handleUse(message)">一键使用</span>
                  <span @click="reGenerate(message)">重新生成</span>
                  <span @click="rewrite(message)">改写</span>
                  <!-- 改写输入框 -->
                  <div class="rewrite-input-container" v-if="showRewriteInput">
                    <el-input
                      v-model="rewriteContent"
                      type="textarea"
                      :autosize="{ minRows: 1, maxRows: 1 }"
                      placeholder="请输入要改写的内容..."
                      class="rewrite-input"
                    />
                    <div class="rewrite-actions">
                      <!-- X按钮关闭输入框 -->
                      <SvgIcon name="aidialog-send" size="22" @click="startRewrite(message)" />
                      <SvgIcon name="aidialog-close" size="40" @click="cancelRewrite" />
                    </div>
                  </div>
                </div>
              </div>
              <div
                v-if="message.type !== 'record' && message.type !== 'rewrite'"
                :class="['message-item', message.type]"
              >
                <div v-if="message.type === 'ai'" class="message-avatar">
                  <div class="avatar-circle">
                    <el-icon><Avatar /></el-icon>
                  </div>
                </div>

                <div class="message-content-wrapper">
                  <div class="message-bubble">
                    <div class="message-text">{{ message.content }}</div>
                  </div>
                  <div class="message-time">{{ formatTime(message.timestamp) }}</div>
                </div>
              </div>
            </div>

            <!-- AI思考中的提示 -->
            <div v-if="isAiThinking" class="message-item ai thinking">
              <div class="message-avatar">
                <div class="avatar-circle thinking">
                  <el-icon><Avatar /></el-icon>
                </div>
              </div>
              <div class="message-content-wrapper">
                <div class="message-bubble thinking-bubble">
                  <div class="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <div class="thinking-text">AI正在思考中...</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 底部输入区域 -->
        <div class="chat-footer">
          <div class="input-container">
            <div class="input-wrapper">
              <el-input
                v-model="inputMessage"
                type="textarea"
                :rows="5"
                :placeholder="placeholder"
                @keydown.enter.exact.prevent="sendMessage"
                @keydown.shift.enter.prevent="addNewLine"
                class="message-input"
                resize="none"
              ></el-input>
              <div class="send-button-wrapper">
                <el-button
                  type="primary"
                  @click="sendMessage"
                  :loading="isAiThinking"
                  :disabled="!inputMessage.trim()"
                  class="send-btn"
                  circle
                >
                  <el-icon><Promotion /></el-icon>
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, watch } from 'vue'
import { ChatDotRound, Avatar, Promotion } from '@element-plus/icons-vue'
import {
  intelligence,
  edit,
  getAIChatContent,
  getDialogHistory,
  deleteDialogHistory,
  deleteById
} from '@/api/dialog'
import SvgIcon from './SvgIcon.vue'
import { ElMessageBox } from 'element-plus'
const hoveredMessageId = ref(null)
const showRewriteInput = ref(false)
const rewriteContent = ref('')
// 改写
const rewrite = message => {
  rewriteContent.value = ''
  showRewriteInput.value = true
}
const startRewrite = async message => {
  isAiThinking.value = true
  const params = {
    msg: message.originContent,
    prompt: rewriteContent.value,
    scriptId: props.context.scriptId
  }

  try {
    const { info } = await edit(params)
    showRewriteInput.value = false
    isAiThinking.value = false
    const aiMessage = {
      id: Date.now() + 1,
      type: 'rewrite',
      originContent: info.content,
      handleType: info.type,
      content: info.response,
      timestamp: new Date()
    }
    messages.value.push(aiMessage)
  } catch (err) {
    console.log(err)
  }
}
const cancelRewrite = () => {
  showRewriteInput.value = false
}
// Props定义
const props = defineProps({
  title: {
    type: String,
    default: '恒星小助手'
  },
  placeholder: {
    type: String,
    default: '创作遇到困难，尝试给恒星AI发送消息吧！ '
  },
  welcomeMessage: {
    type: String,
    default:
      '您好！我是AI创意助手，可以帮您优化剧本创意、提供灵感建议、完善人物设定等。有什么可以帮助您的吗？'
  },
  autoExpand: {
    type: Boolean,
    default: false
  },
  // 外部传入的上下文信息，用于生成更准确的AI回复
  context: {
    type: Object,
    default: () => ({})
  }
})

// Events定义
const emit = defineEmits(['message-sent', 'ai-replied', 'expanded', 'collapsed', 'use'])

// AI对话状态
const isExpanded = ref(false)
const inputMessage = ref('')
const isAiThinking = ref(false)
const messages = ref([])
const messageList = ref(null)

// Computed property to find the last rewrite record
const lastRecord = computed(() => {
  const records = messages.value.filter(
    message => message.type === 'rewrite' || message.type === 'record'
  )
  return records.length > 0 ? records[records.length - 1] : null
})

// Method to check if a message is the last rewrite record
const isLastRecord = message => {
  return lastRecord.value && message.id === lastRecord.value.id
}
// 初始化欢迎消息
onMounted(() => {
  // if (props.welcomeMessage) {
  //   messages.value.push({
  //     id: Date.now(),
  //     type: 'ai',
  //     content: props.welcomeMessage,
  //     timestamp: new Date()
  //   })
  // }
})

// 监听autoExpand属性变化
watch(
  () => props.autoExpand,
  newVal => {
    if (newVal && !isExpanded.value) {
      isExpanded.value = true
      emit('expanded')
    }
  }
)

watch(
  () => props.context.historyId,
  newVal => {
    if (newVal) {
      // 请求接口详情
      getHistory()
    }
  }
)

const records = ref([])
const handleIntelligence = async () => {
  isAiThinking.value = true
  const params = {
    type: props.context.handleType,
    prompt: props.context.prompt,
    scriptId: props.context.scriptId
  }
  try {
    const { info } = await intelligence(params)
    isAiThinking.value = false
    const aiMessage = {
      id: Date.now() + 1,
      type: 'record',
      originContent: info.content,
      handleType: info.type,
      content: info.response,
      timestamp: new Date()
    }
    messages.value.push(aiMessage)
  } catch (err) {
    console.log(err)
  }
}
const handleUse = record => {
  emit('use', record)
}

// 重新生成
const reGenerate = async message => {
  isAiThinking.value = true
  const params = {
    type: message.handleType,
    prompt: message.originContent,
    scriptId: props.context.scriptId
  }
  try {
    const { info } = await intelligence(params)
    isAiThinking.value = false
    const aiMessage = {
      id: Date.now() + 1,
      type: 'record',
      originContent: info.content,
      handleType: info.type,
      content: info.response,
      timestamp: new Date()
    }
    messages.value.push(aiMessage)
  } catch (err) {
    console.log(err)
  }
}

const getHistory = async () => {
  console.log(props.context.historyId)
  const { info } = await getDialogHistory({ type: 2, scriptId: props.context.historyId })
  for (let i = 0; i < info.length; i++) {
    const item = info[i]
    const message = {
      id: item?.id,
      type:
        item.formatType === 1
          ? 'record'
          : item.formatType === 2
            ? 'rewrite'
            : item.aiChatType === 2
              ? 'ai'
              : 'user',
      content: item.content,
      timestamp: new Date()
    }
    messages.value.push(message)
  }
}
const deleteRecord = id => {
  // 弹框确认是否删除
  ElMessageBox.confirm(
    '确定要删除吗？此操作不可撤销！', // 提示内容
    '警告', // 标题
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning' // 显示警告图标
    }
  ).then(async () => {
    await deleteById({ id })
    messages.value = messages.value.filter(item => item.id !== id)
  })
}
const clearChat = () => {
  // 弹框确认是否删除
  ElMessageBox.confirm(
    '确定要删除吗？此操作不可撤销！', // 提示内容
    '警告', // 标题
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning' // 显示警告图标
    }
  ).then(async () => {
    await deleteDialogHistory({ scriptId: props.context.scriptId })
    messages.value = []
  })
}
// 展开/收起对话
const toggleChat = () => {
  isExpanded.value = !isExpanded.value
  if (isExpanded.value) {
    emit('expanded')
  } else {
    emit('collapsed')
  }
}

// 对外暴露的方法：手动展开
const expand = () => {
  if (!isExpanded.value) {
    isExpanded.value = true
    emit('expanded')
  }
}

// 对外暴露的方法：手动收起
const collapse = () => {
  if (isExpanded.value) {
    isExpanded.value = false
    emit('collapsed')
  }
}

// 对外暴露的方法：发送AI消息
const sendAIMessage = content => {
  messages.value.push({
    id: Date.now(),
    type: 'ai',
    content,
    timestamp: new Date()
  })
  nextTick(() => scrollToBottom())
  emit('ai-replied', { content })
}

// 添加换行功能
const addNewLine = () => {
  inputMessage.value += '\n'
}

// 发送消息
const sendMessage = async () => {
  if (!inputMessage.value.trim()) return

  // 添加用户消息
  const userMessage = {
    id: Date.now(),
    type: 'user',
    content: inputMessage.value,
    timestamp: new Date()
  }
  messages.value.push(userMessage)

  const userInput = inputMessage.value
  inputMessage.value = ''

  // 触发消息发送事件
  emit('message-sent', { content: userInput, context: props.context })

  // 滚动到底部
  await nextTick()
  scrollToBottom()

  // 显示AI思考状态
  isAiThinking.value = true

  const params = {
    type: 2,
    prompt: userInput,
    scriptId: props.context.scriptId,
    formatType: 3
  }
  const { info } = await getAIChatContent(params)
  const aiMessage = {
    id: Date.now() + 1,
    type: 'ai',
    content: info,
    timestamp: new Date()
  }
  // const aiResponse = await getAIResponse(userInput)
  // const aiMessage = {
  //   id: Date.now() + 1,
  //   type: 'ai',
  //   content: aiResponse,
  //   timestamp: new Date()
  // }
  messages.value.push(aiMessage)

  isAiThinking.value = false
  await nextTick()
  scrollToBottom()

  // 触发AI回复事件
  emit('ai-replied', { content: aiResponse })
}

// 智能AI回复逻辑
const getAIResponse = async userInput => {
  const input = userInput.toLowerCase()

  // 基于上下文的智能回复
  if (props.context.type) {
    const typeLabel = getTypeLabel(props.context.type)
    if (input.includes('优化') || input.includes('改进')) {
      return `针对您的${typeLabel}创意，我建议从以下几个方面进行优化：

1. 加强人物动机的合理性
2. 增加情节的戏剧张力
3. 完善对白的真实感
4. 丰富场景的视觉效果

您希望重点优化哪个方面呢？`
    }
  }

  // 通用关键词回复
  if (input.includes('人物') || input.includes('角色')) {
    return `关于人物设定，我建议您从以下几个方面来塑造角色：

1. 背景故事：角色的成长经历和重要事件
2. 性格特征：独特的个性和行为模式
3. 目标动机：角色想要达成的目标
4. 内在冲突：角色面临的内心挣扎

这样能让角色更加立体和真实。`
  } else if (input.includes('剧情') || input.includes('情节')) {
    return `剧情构建建议：

1. 开端：设置引人入胜的开场
2. 发展：逐步推进矛盾冲突
3. 高潮：达到情感或戏剧的顶点
4. 结局：给出满意的解决方案

记住要保持故事的节奏感和观众的参与度。`
  } else if (input.includes('对话') || input.includes('台词')) {
    return `编写对话的技巧：

1. 符合角色身份和性格
2. 推进剧情发展
3. 自然流畅，避免说教
4. 富有情感色彩

好的对话应该既能表现角色特点，又能推动故事前进。`
  } else {
    const responses = [
      '这是一个很有趣的创意方向！我建议您可以从角色的内心冲突入手，这往往能产生最引人入胜的故事。',
      '根据您的描述，我觉得可以加入一些意外转折来增强故事张力。观众喜欢被惊喜到！',
      '您的想法很有潜力！建议深入挖掘角色的情感层面，这能让观众产生更强的共鸣。',
      '从编剧角度来说，建议您考虑一下故事的主题深度，一个好的主题能让作品更有意义。',
      '这个设定很有创意！您可以考虑添加一些象征性元素，让故事更具艺术价值。'
    ]
    return responses[Math.floor(Math.random() * responses.length)]
  }
}

// 获取类型标签
const getTypeLabel = type => {
  const typeMap = {
    romance: '爱情剧',
    mystery: '悬疑剧',
    historical: '历史剧',
    scifi: '科幻剧',
    comedy: '喜剧'
  }
  return typeMap[type] || type
}

// 滚动到底部
const scrollToBottom = () => {
  if (messageList.value) {
    messageList.value.scrollTop = messageList.value.scrollHeight
  }
}

// 格式化时间
const formatTime = timestamp => {
  return new Date(timestamp).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 对外暴露的方法
defineExpose({
  expand,
  collapse,
  sendAIMessage,
  handleIntelligence
})
</script>

<style scoped lang="scss">
.ai-chat-container {
  position: fixed;
  top: 66px;
  right: 0;

  z-index: 1000;
  width: 500px;

  .chat-toggle {
    position: absolute;
    top: 10px;
    right: 20px;
    transform: translateY(-50%);
    // z-index: 1001;

    .toggle-button {
      // background: linear-gradient(135deg, #6366f1, #8b5cf6);
      // color: white;
      // padding: 12px 18px;
      // border-radius: 20px 0 0 20px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 10px;
      // box-shadow: 0 8px 32px rgba(99, 102, 241, 0.4);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      // min-width: 140px;
      justify-content: center;
      // border: 1px solid rgba(255, 255, 255, 0.1);

      .ai-avatar {
        display: flex;
        align-items: center;
        justify-content: center;

        .el-icon {
          font-size: 22px;
        }
      }

      .toggle-text {
        font-weight: 600;
        font-size: 14px;
        letter-spacing: 0.5px;
      }
    }
  }

  .chat-panel {
    width: 500px;
    padding: 0 10px;
    height: calc(100vh - 80px);
    background: #1c1c1c;
    backdrop-filter: blur(20px);
    display: flex;
    flex-direction: column;
    box-shadow: -10px 0 50px rgba(0, 0, 0, 0.5);

    .chat-header {
      padding: 20px 10px 0 10px;
      color: var(--color-text-title);
      .header-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
        font-size: 18px;
        &:first-child {
          margin-bottom: 6px;
        }
      }

      .title-box {
        h3 {
          font-weight: bold;
        }
        > div {
          display: flex;
          align-items: center;
          gap: 6px;
          .svg-box {
            width: 30px;
            height: 30px;
            border-radius: 6px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            &:hover {
              background: var(--color-button-background-transparent);
            }
          }
          span {
            cursor: pointer;
          }
        }
        svg {
          cursor: pointer;
        }
      }

      .ai-info {
        display: flex;
        align-items: flex-start;
        gap: 12px;

        .ai-avatar-large {
          svg {
            width: 27px;
            height: 27px;
          }
        }

        .ai-title {
          h3 {
            color: var(--color-button-background-linear-green1);
            font-size: 18px;
            margin: 0;
            line-height: 1.2;
          }

          .ai-subtitle {
            color: #87929c;
            font-size: 14px;
            margin: 10px 0 0 0;
            line-height: 1.2;
            margin-bottom: 6px;
          }
        }
      }

      .close-btn {
        color: rgba(255, 255, 255, 0.8);
        font-size: 20px;
        padding: 8px;
        border-radius: 8px;
        transition: all 0.2s ease;
      }
    }

    .chat-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow-y: hidden;
      .chat-item {
        width: 470px;
        height: 260px;
        border-radius: 20px;
        background: #000000;
        margin: 6px;
        &:hover {
          box-shadow: 0px 0px 6px #00ffee;
        }
        color: var(--color-text-title);
        .title {
          padding: 14px 20px;
          font-size: 18px;
          display: flex;
          justify-content: space-between;
          svg {
            cursor: pointer;
          }
        }
        .des {
          padding: 0 20px;
          color: var(--color-text-primary);
          height: calc(100% - 114px);
          height: 145px;
          overflow-y: auto;
          font-size: 16px;
        }
        .handle-box {
          height: 57px;
          border-top: 1px solid var(--color-text-title);
          display: flex;
          justify-content: space-around;
          align-items: center;
          font-size: 18px;
          position: relative;
          > span {
            cursor: pointer;
          }
          .rewrite-input-container {
            position: absolute;
            top: 0px;
            left: 10px;
            height: 50px;
            width: calc(100% - 20px);
            background: black;
            border: 1px solid rgba(26, 238, 243, 1);
            border-radius: 50px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            :deep(.el-textarea__inner) {
              background: none;
              box-shadow: none;
              resize: none;
              margin-left: 10px;
            }
            .rewrite-actions {
              display: flex;
              align-items: center;
              gap: 20px;
              padding-right: 10px;
              svg {
                cursor: pointer;
              }
            }
          }
        }
        .border-top-none {
          border-top: 0;
        }
      }
    }

    .message-list {
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 12px;

      .message-item {
        display: flex;
        gap: 12px;
        animation: slideInFromBottom 0.4s cubic-bezier(0.4, 0, 0.2, 1);

        &.user {
          flex-direction: row-reverse;
          margin-left: 40px;

          .message-content-wrapper {
            .message-bubble {
              background: linear-gradient(135deg, #6366f1, #8b5cf6);
              color: white;
              border-radius: 20px 20px 5px 20px;
              box-shadow: 0 4px 16px rgba(99, 102, 241, 0.3);
            }

            .message-time {
              text-align: right;
            }
          }
        }

        &.ai {
          margin-right: 40px;

          .message-avatar {
            .avatar-circle {
              width: 40px;
              height: 40px;
              border-radius: 12px;
              background: linear-gradient(135deg, #6366f1, #8b5cf6);
              display: flex;
              align-items: center;
              justify-content: center;
              box-shadow: 0 4px 16px rgba(99, 102, 241, 0.3);

              &.thinking {
                animation: pulse 2s infinite;
              }

              .el-icon {
                font-size: 20px;
                color: white;
              }
            }
          }

          .message-content-wrapper {
            .message-bubble {
              background: rgba(255, 255, 255, 0.08);
              color: white;
              border: 1px solid rgba(147, 51, 234, 0.2);
              border-radius: 20px 20px 20px 5px;
              backdrop-filter: blur(10px);

              &.thinking-bubble {
                background: rgba(99, 102, 241, 0.2);
                border-color: rgba(99, 102, 241, 0.3);
              }
            }
          }
        }

        .message-content-wrapper {
          max-width: 300px;

          .message-bubble {
            padding: 16px 20px;
            position: relative;
            transition: all 0.2s ease;

            &:hover {
              transform: translateY(-1px);
            }

            .message-text {
              line-height: 1.6;
              font-size: 14px;
              white-space: pre-wrap;
              word-break: break-word;
            }

            .thinking-text {
              color: rgba(255, 255, 255, 0.8);
              font-size: 13px;
              margin-top: 8px;
              font-style: italic;
            }

            .typing-indicator {
              display: flex;
              gap: 6px;
              align-items: center;
              margin-bottom: 4px;

              span {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background: rgba(99, 102, 241, 0.8);
                animation: typing 1.4s infinite ease-in-out;

                &:nth-child(1) {
                  animation-delay: -0.32s;
                }
                &:nth-child(2) {
                  animation-delay: -0.16s;
                }
                &:nth-child(3) {
                  animation-delay: 0s;
                }
              }
            }
          }

          .message-time {
            font-size: 11px;
            color: rgba(255, 255, 255, 0.5);
            margin-top: 8px;
          }
        }
      }
    }

    .chat-footer {
      .input-container {
        .input-wrapper {
          display: flex;
          gap: 12px;
          align-items: flex-end;
          background: rgba(96, 111, 117, 0.1);
          border-radius: 16px;
          padding: 12px;
          transition: all 0.3s ease;
          margin-bottom: 12px;

          .message-input {
            flex: 1;

            :deep(.el-textarea__inner) {
              background: transparent;
              border: none;
              color: white;
              resize: none;
              font-size: 14px;
              line-height: 1.5;
              padding: 0;
              outline: none;
              box-shadow: none;

              &::placeholder {
                color: rgba(255, 255, 255, 0.6);
              }

              &:focus {
                box-shadow: none;
                outline: none;
              }
            }
          }

          .send-button-wrapper {
            .send-btn {
              background: linear-gradient(135deg, #6366f1, #8b5cf6);
              border: none;
              width: 36px;
              height: 36px;
              transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
              box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);

              &:hover:not(:disabled) {
                background: linear-gradient(135deg, #5b21b6, #7c3aed);
                transform: scale(1.1) rotate(5deg);
                box-shadow: 0 6px 20px rgba(99, 102, 241, 0.6);
              }

              &:disabled {
                background: rgba(255, 255, 255, 0.1);
                cursor: not-allowed;
                transform: none;
                box-shadow: none;
              }

              .el-icon {
                font-size: 18px;
                transition: transform 0.2s ease;
              }

              &:active:not(:disabled) {
                transform: scale(0.95);
              }
            }
          }
        }
      }
    }
  }

  // 对话面板动画
  .chat-slide-enter-active {
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .chat-slide-leave-active {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .chat-slide-enter-from {
    transform: translateX(100%);
    opacity: 0;
  }

  .chat-slide-leave-to {
    transform: translateX(100%);
    opacity: 0;
  }

  // 消息从底部滑入动画
  @keyframes slideInFromBottom {
    from {
      opacity: 0;
      transform: translateY(30px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  // 脉动动画
  @keyframes pulse {
    0% {
      box-shadow: 0 4px 16px rgba(99, 102, 241, 0.3);
      transform: scale(1);
    }
    50% {
      box-shadow: 0 6px 24px rgba(99, 102, 241, 0.6);
      transform: scale(1.05);
    }
    100% {
      box-shadow: 0 4px 16px rgba(99, 102, 241, 0.3);
      transform: scale(1);
    }
  }

  // 打字动画
  @keyframes typing {
    0%,
    60%,
    100% {
      transform: translateY(0);
      opacity: 0.4;
    }
    30% {
      transform: translateY(-8px);
      opacity: 1;
    }
  }

  // 旧的fadeInUp动画保留作为备用
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
}

// 响应式设计
@media (max-width: 1400px) {
  .ai-chat-container .chat-panel {
    width: 350px;
  }
}

@media (max-width: 768px) {
  .ai-chat-container {
    .chat-toggle .toggle-button {
      min-width: 100px;
      padding: 12px;
      font-size: 12px;

      &.expanded {
        left: -20px;
      }
    }

    .chat-panel {
      width: 100vw;
    }
  }
}

@media (max-width: 480px) {
  .ai-chat-container .chat-panel .message-list .message-item .message-bubble {
    max-width: 240px;
  }
}
</style>
