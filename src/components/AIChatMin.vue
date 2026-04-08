<template>
  <div class="ai-chat-container" v-if="isPanelShow">

    <!-- AI对话面板 -->
    <transition name="chat-slide">
      <div class="chat-panel">
        <!-- 顶部标题栏 -->
        <div class="chat-header">
          <div class="header-content title-box">
            <h3>{{ title }}</h3>
            <div>
              <span @click="clearChat" class="clear-history">清空历史</span>
              <SvgIcon name="aidialog-expand" @click="toggleChat" class="expand-icon" />
            </div>
          </div>
          <div class="header-content">
            <div class="ai-info">
              <div class="ai-avatar-large">
                <SvgIcon name="aidialog-avatar" />
              </div>
              <div class="ai-title">
                <h3>{{ title }}</h3>
                <p class="ai-subtitle">我可以帮您创作，告诉我风格、主题或灵感吧～</p>
              </div>
            </div>
          </div>
        </div>

        <!-- 对话内容区 -->
        <div class="chat-body">
          <div class="message-list" ref="messageList">
            <div v-for="message in messages" :key="message.id">
              <!-- 系统记录消息 -->
              <div
                class="chat-item"
                v-if="message.type === 'record' || message.type === 'rewrite'"
                @mouseenter="hoveredMessageId = message.id"
                @mouseleave="hoveredMessageId = null"
              >
                <div class="title">
                  <span>{{ message.type === 'rewrite' ? '改写记录' : '创作记录' }}</span>
                  <SvgIcon name="aidialog-delete" v-if="hoveredMessageId === message.id" @click="deleteRecord(message.id)" />
                </div>
                <div class="des">{{ message.content }}</div>
                <div
                  class="handle-box"
                  :class="{ 'border-top-none': showRewriteInput }"
                  v-if="isLastRecord(message) && !props.context.historyId"
                >
                  <span @click="handleUse(message)" class="action-btn">一键使用</span>
                  <span @click="reGenerate(message)" class="action-btn">重新生成</span>
                  <span @click="rewrite(message)" class="action-btn">改写</span>
                  
                  <!-- 改写输入框 -->
                  <div class="rewrite-input-container" v-if="showRewriteInput && currentRewriteId === message.id">
                    <el-input
                      v-model="rewriteContent"
                      type="textarea"
                      :autosize="{ minRows: 1, maxRows: 3 }"
                      placeholder="请输入要改写的要求..."
                      class="rewrite-input"
                      @keydown.enter.exact.prevent="startRewrite(message)"
                    />
                    <div class="rewrite-actions">
                      <SvgIcon name="aidialog-send" size="20" @click="startRewrite(message)" class="action-icon" />
                      <SvgIcon name="aidialog-close" size="20" @click="cancelRewrite" class="action-icon" />
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- 用户和AI消息 -->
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

            <!-- AI思考中提示 -->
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
                  <div class="thinking-text">正在构思...</div>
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
                :rows="3"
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
  deleteDialogHistory
} from '@/api/dialog'
import SvgIcon from './SvgIcon.vue'

// Props定义
const props = defineProps({
  title: {
    type: String,
    default: '创作助手'
  },
  placeholder: {
    type: String,
    default: '请告诉我您想创作的内容、风格、主题（如爱情/梦想）...'
  },
  welcomeMessage: {
    type: String,
    default: '您好！我可以帮您创作各类风格的内容，有什么想法或需求都可以告诉我哦～'
  },
  isExpanded: {
    type: Boolean,
    default: false
  },
  context: {
    type: Object,
    default: () => ({})
  }
})

// 事件定义
const emit = defineEmits(['message-sent', 'ai-replied', 'expanded', 'collapsed', 'use'])

// 状态管理
const isPanelShow = ref(props.isExpanded)
const isInnerExpanded = ref(false)
const inputMessage = ref('')
const isAiThinking = ref(false)
const messages = ref([])
const messageList = ref(null)
const hoveredMessageId = ref(null)
const showRewriteInput = ref(false)
const rewriteContent = ref('')
const currentRewriteId = ref(null)

// 计算属性
const lastRecord = computed(() => {
  const records = messages.value.filter(
    message => message.type === 'rewrite' || message.type === 'record'
  )
  return records.length > 0 ? records[records.length - 1] : null
})

// 方法定义
const isLastRecord = (message) => {
  return lastRecord.value && message.id === lastRecord.value.id
}

// 初始化
onMounted(() => {
  // 显示欢迎消息
  if (props.welcomeMessage && messages.value.length === 0) {
    messages.value.push({
      id: Date.now(),
      type: 'ai',
      content: props.welcomeMessage,
      timestamp: new Date()
    })
    nextTick(() => scrollToBottom())
  }

  // 监听外部展开状态
  if (props.isExpanded) {
    isInnerExpanded.value = true
    emit('expanded')
  }
})

// 监听外部状态变化
watch(() => props.isExpanded, (newVal) => {
  if (newVal && !isPanelShow.value) {
    isPanelShow.value = true
    isInnerExpanded.value = true
    nextTick(() => scrollToBottom())
    emit('expanded')
  }
})

// 加载历史记录
const getHistory = async () => {
  if (props.context.historyId) {
    try {
      const { info } = await getDialogHistory({ 
        type: 2, 
        scriptId: props.context.historyId 
      })
      
      const historyMessages = info.map((item, index) => ({
        id: Date.now() + index,
        type: item.formatType === 1 
          ? 'record' 
          : item.formatType === 2 
            ? 'rewrite' 
            : item.aiChatType === 2 
              ? 'ai' 
              : 'user',
        content: item.content,
        timestamp: new Date(item.createTime || Date.now())
      }))
      
      messages.value = historyMessages
      nextTick(() => scrollToBottom())
    } catch (error) {
      console.error('加载历史记录失败:', error)
    }
  }
}

// 清空聊天记录
const clearChat = async () => {
  try {
    if (props.context.scriptId) {
      await deleteDialogHistory({ scriptId: props.context.scriptId })
    }
    messages.value = []
  } catch (error) {
    console.error('清空记录失败:', error)
  }
}

// 删除单条记录
const deleteRecord = (id) => {
  messages.value = messages.value.filter(msg => msg.id !== id)
}

// 切换聊天面板显示状态
const toggleChat = () => {
  isPanelShow.value = !isPanelShow.value
  
  if (isPanelShow.value) {
    isInnerExpanded.value = true
    nextTick(() => scrollToBottom())
    emit('expanded')
  } else {
    isInnerExpanded.value = false
    emit('collapsed')
  }
}

// 展开面板
const expand = () => {
  if (!isPanelShow.value) {
    isPanelShow.value = true
    isInnerExpanded.value = true
    nextTick(() => scrollToBottom())
    emit('expanded')
  }
}

// 收起面板
const collapse = () => {
  if (isPanelShow.value) {
    isPanelShow.value = false
    isInnerExpanded.value = false
    emit('collapsed')
  }
}

// 添加换行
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
  
  // 触发事件
  emit('message-sent', { content: userInput, context: props.context })
  
  // 滚动到底部
  await nextTick()
  scrollToBottom()
  
  // 显示AI思考状态
  isAiThinking.value = true
  
  try {
    // 发送请求获取AI回复
    const params = {
      type: 2,
      prompt: userInput,
      scriptId: props.context.scriptId || '',
      formatType: 3,
      // 歌词创作场景标识
      scene: 'lyric'
    }
    
    const { info } = await getAIChatContent(params)
    
    // 添加AI回复
    const aiMessage = {
      id: Date.now() + 1,
      type: 'ai',
      content: info,
      timestamp: new Date()
    }
    messages.value.push(aiMessage)
    
    // 触发AI回复事件
    emit('ai-replied', { content: info })
  } catch (error) {
    console.error('获取AI回复失败:', error)
    messages.value.push({
      id: Date.now() + 2,
      type: 'ai',
      content: '抱歉，获取回复失败，请稍后再试',
      timestamp: new Date()
    })
  } finally {
    isAiThinking.value = false
    await nextTick()
    scrollToBottom()
  }
}

// 处理改写
const rewrite = (message) => {
  rewriteContent.value = ''
  showRewriteInput.value = true
  currentRewriteId.value = message.id
  nextTick(() => {
    const input = document.querySelector('.rewrite-input textarea')
    input?.focus()
  })
}

// 开始改写
const startRewrite = async (message) => {
  if (!rewriteContent.value.trim()) return
  
  isAiThinking.value = true
  showRewriteInput.value = false
  
  try {
    const params = {
      msg: message.originContent || message.content,
      prompt: rewriteContent.value,
      scriptId: props.context.scriptId || '',
      scene: 'lyric'
    }

    const { info } = await edit(params)
    
    const aiMessage = {
      id: Date.now() + 1,
      type: 'rewrite',
      originContent: info.content,
      handleType: info.type,
      content: info.response,
      timestamp: new Date()
    }
    messages.value.push(aiMessage)
  } catch (error) {
    console.error('改写失败:', error)
    messages.value.push({
      id: Date.now() + 2,
      type: 'ai',
      content: '抱歉，改写失败，请稍后再试',
      timestamp: new Date()
    })
  } finally {
    isAiThinking.value = false
    currentRewriteId.value = null
    nextTick(() => scrollToBottom())
  }
}

// 取消改写
const cancelRewrite = () => {
  showRewriteInput.value = false
  currentRewriteId.value = null
}

// 一键使用
const handleUse = (record) => {
  emit('use', record)
}

// 重新生成
const reGenerate = async (message) => {
  isAiThinking.value = true
  
  try {
    const params = {
      type: message.handleType || 'lyric',
      prompt: message.originContent || message.content,
      scriptId: props.context.scriptId || '',
      scene: 'lyric'
    }
    
    const { info } = await intelligence(params)
    
    const aiMessage = {
      id: Date.now() + 1,
      type: 'record',
      originContent: info.content,
      handleType: info.type,
      content: info.response,
      timestamp: new Date()
    }
    messages.value.push(aiMessage)
  } catch (error) {
    console.error('重新生成失败:', error)
    messages.value.push({
      id: Date.now() + 2,
      type: 'ai',
      content: '抱歉，生成失败，请稍后再试',
      timestamp: new Date()
    })
  } finally {
    isAiThinking.value = false
    nextTick(() => scrollToBottom())
  }
}

// AI智能回复逻辑（歌词场景优化）
const getAIResponse = async (userInput) => {
  const input = userInput.toLowerCase()
  const isLyricScene = props.context.scene === 'lyric' || props.context.type === 'lyric'

  // 歌词场景专属回复
  if (isLyricScene) {
    if (input.includes('写') && (input.includes('歌词') || input.includes('歌'))) {
      return `您需要创作什么风格的歌词呢？可以告诉我：
1. 音乐风格（如流行、民谣、rap、古风）
2. 歌词主题（如爱情、青春、梦想、离别）
3. 特殊要求（如段落数、押韵方式、关键词）
例如："帮我写一首流行风格的爱情歌词，2段主歌+1段副歌，包含'星空'这个词"`
    } 
    else if (input.includes('风格') || input.includes('类型')) {
      return `常见的歌词风格及特点：
- 流行：旋律性强，语言通俗，适合大众传唱
- 民谣：叙事性强，情感细腻，常用吉他伴奏
- 古风：用词典雅，融入诗词元素，适合古装场景
- rap：节奏鲜明，注重flow，多为叙事或表达态度
- 摇滚：情感强烈，多用比喻和夸张手法

您更倾向于哪种风格呢？`
    }
    else if (input.includes('结构') || input.includes('段落')) {
      return `歌词常见结构参考：
1. 主歌(Verse)：叙述故事背景，通常2-3段
2. 副歌(Chorus)：歌曲核心，重复出现，朗朗上口
3. 预副歌(Pre-Chorus)：连接主歌和副歌的过渡部分
4. 桥段(Bridge)：提供对比和变化，通常在最后一次副歌前

您需要什么结构的歌词呢？`
    }
  }

  // 通用回复
  const responses = [
    '这是一个很有趣的创作方向！我可以帮您细化这个想法。',
    '您的灵感很棒！需要我从哪个角度帮您展开创作呢？',
    '这个主题很有潜力，您希望歌词偏向叙事还是抒情呢？',
    '我可以帮您创作符合这个风格的歌词，需要多长的篇幅呢？',
    '这个关键词很有画面感，我会围绕它来创作，您还有其他要求吗？'
  ]
  
  return responses[Math.floor(Math.random() * responses.length)]
}

// 滚动到底部
const scrollToBottom = () => {
  if (messageList.value) {
    messageList.value.scrollTop = messageList.value.scrollHeight
  }
}

// 格式化时间
const formatTime = (timestamp) => {
  return new Date(timestamp).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 对外暴露方法
defineExpose({
  expand,
  collapse,
  sendAIMessage: (content) => {
    messages.value.push({
      id: Date.now(),
      type: 'ai',
      content,
      timestamp: new Date()
    })
    nextTick(() => scrollToBottom())
    emit('ai-replied', { content })
  },

})

</script>

<style scoped lang="scss">
.ai-chat-container {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 9999;
  width: 400px;
  height: 100vh;


  .chat-panel {
    width: 100%;
    height: 100%;
    background: #181c24;
    backdrop-filter: blur(20px);
    border-left: 1px solid rgba(147, 51, 234, 0.3);
    display: flex;
    flex-direction: column;
    box-shadow: -10px 0 50px rgba(0, 0, 0, 0.5);

    .chat-header {
      padding: 20px 10px 0 10px;
      color: #fff;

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
          margin: 0;
        }
        
        > div {
          display: flex;
          align-items: center;
          gap: 15px;
          
          .clear-history {
            cursor: pointer;
            font-size: 14px;
            color: rgba(255, 255, 255, 0.7);
            transition: color 0.2s;
            
            &:hover {
              color: #fff;
            }
          }
          
          .expand-icon {
            cursor: pointer;
            color: rgba(255, 255, 255, 0.7);
            transition: color 0.2s;
            
            &:hover {
              color: #fff;
            }
          }
        }
      }

      .ai-info {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 0;

        .ai-avatar-large {
          svg {
            width: 52px;
            height: 78px;
          }
        }

        .ai-title {
          h3 {
            color: #fff;
            font-size: 18px;
            font-weight: 700;
            margin: 0;
            line-height: 1.2;
          }

          .ai-subtitle {
            color: rgba(255, 255, 255, 0.7);
            font-size: 14px;
            margin: 5px 0 0 0;
            line-height: 1.4;
          }
        }
      }
    }

    .chat-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow-y: hidden;
      padding: 10px;

      .chat-item {
        width: 100%;
        border-radius: 12px;
        background: rgba(0, 0, 0, 0.5);
        margin-bottom: 10px;
        color: #fff;
        transition: all 0.2s;
        
        &:hover {
          box-shadow: 0px 0px 6px rgba(0, 255, 238, 0.5);
        }

        .title {
          padding: 12px 15px;
          font-size: 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          
          svg {
            cursor: pointer;
            color: rgba(255, 255, 255, 0.5);
            transition: color 0.2s;
            
            &:hover {
              color: #ff4d4f;
            }
          }
        }

        .des {
          padding: 15px;
          color: rgba(255, 255, 255, 0.9);
          max-height: 180px;
          overflow-y: auto;
          font-size: 14px;
          line-height: 1.6;
          
          &::-webkit-scrollbar {
            width: 6px;
          }
          
          &::-webkit-scrollbar-thumb {
            background: rgba(255, 255, 255, 0.2);
            border-radius: 3px;
          }
        }

        .handle-box {
          height: 48px;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          justify-content: space-around;
          align-items: center;
          font-size: 14px;
          position: relative;
          
          .action-btn {
            cursor: pointer;
            color: rgba(255, 255, 255, 0.7);
            transition: all 0.2s;
            
            &:hover {
              color: #00ffee;
              transform: translateY(-1px);
            }
          }

          .rewrite-input-container {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.8);
            border-radius: 0 0 12px 12px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 15px;
            
            :deep(.el-textarea) {
              flex: 1;
              margin-right: 10px;
              
              .el-textarea__inner {
                background: rgba(0, 0, 0, 0.8); // 修改为与上级容器一致的背景色

                border: 1px solid rgba(26, 238, 243, 0.5);
                color: #fff;
                resize: none;
                padding: 8px 12px;
                border-radius: 6px;
                height: 36px;
                line-height: 1.4;
                font-size: 14px;
                
                &::placeholder {
                  color: rgba(255, 255, 255, 0.5);
                }
              }
            }

            .rewrite-actions {
              display: flex;
              align-items: center;
              gap: 10px;
              
              .action-icon {
                cursor: pointer;
                color: rgba(255, 255, 255, 0.7);
                transition: all 0.2s;
                
                &:hover {
                  color: #00ffee;
                }
              }
            }
          }
        }
        
        .border-top-none {
          border-top: none;
        }
      }

      .message-list {
        flex: 1;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding-right: 5px;
        
        &::-webkit-scrollbar {
          width: 6px;
        }
        
        &::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 3px;
        }

        .message-item {
          display: flex;
          gap: 10px;
          animation: slideInFromBottom 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          padding: 0 5px;

          &.user {
            flex-direction: row-reverse;
            margin-left: 40px;

            .message-content-wrapper {
              .message-bubble {
                background: linear-gradient(135deg, #6366f1, #8b5cf6);
                color: white;
                border-radius: 18px 18px 5px 18px;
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
                width: 36px;
                height: 36px;
                border-radius: 10px;
                background: linear-gradient(135deg, #6366f1, #8b5cf6);
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 4px 16px rgba(99, 102, 241, 0.3);
                flex-shrink: 0;

                &.thinking {
                  animation: pulse 2s infinite;
                }

                .el-icon {
                  font-size: 18px;
                  color: white;
                }
              }
            }

            .message-content-wrapper {
              .message-bubble {
                background: rgba(255, 255, 255, 0.08);
                color: white;
                border: 1px solid rgba(147, 51, 234, 0.2);
                border-radius: 18px 18px 18px 5px;
                backdrop-filter: blur(10px);

                &.thinking-bubble {
                  background: rgba(99, 102, 241, 0.2);
                  border-color: rgba(99, 102, 241, 0.3);
                }
              }
            }
          }

          .message-content-wrapper {
            max-width: 320px;

            .message-bubble {
              padding: 12px 16px;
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
                margin-top: 6px;
                font-style: italic;
              }

              .typing-indicator {
                display: flex;
                gap: 6px;
                align-items: center;
                margin-bottom: 2px;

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
              margin-top: 6px;
            }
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
          background: #000000;
          border-radius: 16px;
          padding: 12px;
          transition: all 0.3s ease;
          margin-bottom: 20px;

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

  // 动画效果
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

  @keyframes slideInFromBottom {
    from {
      opacity: 0;
      transform: translateY(15px) scale(0.98);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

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

  @keyframes typing {
    0%, 60%, 100% {
      transform: translateY(0);
      opacity: 0.4;
    }
    30% {
      transform: translateY(-6px);
      opacity: 1;
    }
  }
}

// 响应式适配
@media (max-width: 1400px) {
  .ai-chat-container {
    width: 420px;
    
    .chat-panel .message-list .message-item .message-content-wrapper {
      max-width: 260px;
    }
  }
}
:deep(.el-textarea__inner) {
                background: rgba(0, 0, 0, 0.8); // 修改为与上级容器一致的背景色
}
@media (max-width: 768px) {
  .ai-chat-container {
    width: 100vw;
    
    .chat-toggle {
      left: 20px;
      top: 20px;
      transform: none;
      
      .toggle-button {
        border-radius: 20px;
      }
    }
    
    .chat-panel .message-list .message-item {
      margin-left: 10px;
      margin-right: 10px;
    }
    
    .chat-panel .message-list .message-item .message-content-wrapper {
      max-width: calc(100% - 60px);
    }
  }
}
</style>
