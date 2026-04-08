<template>
  <!-- 整体容器 -->
  <div class="ai-dialog-container">
    <!-- 左侧对话列表（可折叠） -->
    <aside class="dialog-sidebar" :class="{ 'sidebar-hidden': !isSidebarVisible }">
      <!-- 折叠/展开按钮 -->
      <button class="toggle-btn" @click="toggleSidebar">
        <i class="fas fa-chevron-left"></i>
      </button>

      <div class="sidebar-content">
        <div class="sidebar-header">
          <h2 class="logo">deepseek</h2>
          <button class="new-chat-btn" @click="handleNewChat">开启新对话</button>
        </div>
        <nav class="chat-list">
          <ul>
            <!-- 今天的对话 -->
            <li class="chat-group">
              <h3 class="group-title">今天</h3>
              <ul class="chat-items">
                <li
                  v-for="(item, index) in todayChats"
                  :key="index"
                  class="chat-item"
                  :class="{ active: currentChatKey === item.key }"
                  @click="switchChat(item.key)"
                >
                  {{ item.title }}
                </li>
              </ul>
            </li>
            <!-- 7天内的对话 -->
            <li class="chat-group">
              <h3 class="group-title">7 天内</h3>
              <ul class="chat-items">
                <li
                  v-for="(item, index) in sevenDaysChats"
                  :key="index"
                  class="chat-item"
                  :class="{ active: currentChatKey === item.key }"
                  @click="switchChat(item.key)"
                >
                  {{ item.title }}
                </li>
              </ul>
            </li>
            <!-- 30天内的对话 -->
            <li class="chat-group">
              <h3 class="group-title">30 天内</h3>
              <ul class="chat-items">
                <li
                  v-for="(item, index) in thirtyDaysChats"
                  :key="index"
                  class="chat-item"
                  :class="{ active: currentChatKey === item.key }"
                  @click="switchChat(item.key)"
                >
                  {{ item.title }}
                </li>
              </ul>
            </li>
          </ul>
        </nav>
        <div class="sidebar-footer">
          <button class="download-app-btn">下载 App <span class="new-tag">NEW</span></button>
          <div class="user-info">个人信息</div>
        </div>
      </div>
    </aside>

    <!-- 右侧内容主区域 -->
    <main class="dialog-main" :class="{ 'full-width': !isSidebarVisible }">
      <!-- 显示/隐藏侧边栏的按钮 -->
      <button class="show-sidebar-btn" @click="toggleSidebar" v-if="!isSidebarVisible">
        <i class="fas fa-chevron-right"></i>
      </button>

      <!-- 顶部标题与操作 -->
      <header class="main-header">
        <h1 class="page-title">{{ currentChat.title }}</h1>
        <div class="action-buttons">
          <button class="copy-btn" @click="handleCopy" :disabled="isPrinting">
            <i class="fas fa-copy"></i> 复制
          </button>
          <button class="download-btn" @click="handleDownload" :disabled="isPrinting">
            <i class="fas fa-download"></i> 下载
          </button>
        </div>
      </header>

      <!-- 内容展示区 -->
      <section class="content-wrapper">
        <!-- 对话内容区域（带打字效果） -->
        <div class="message-section">
          <div class="message-bubble">
            <div class="avatar">
              <i class="fas fa-robot"></i>
            </div>
            <div class="message-content">
              <div class="message-text">{{ displayText }}</div>
              <div class="typing-indicator" v-if="isPrinting">
                <span class="dot"></span>
                <span class="dot"></span>
                <span class="dot"></span>
              </div>
            </div>
          </div>
        </div>

        <!-- 功能按钮区 -->
        <div class="function-buttons">
          <button class="func-btn regenerate-btn" @click="regenerate" :disabled="isPrinting">
            <i class="fas fa-sync-alt"></i> 重新生成
          </button>
          <button class="func-btn rewrite-btn" @click="rewrite" :disabled="isPrinting">
            <i class="fas fa-pen"></i> 改写
          </button>
        </div>

        <!-- 代码块示例 -->
        <div class="code-block" v-if="currentChat.code && !isPrinting">
          <span class="code-lang">css</span>
          <pre><code>{{ currentChat.code }}</code></pre>
        </div>

        <!-- 使用说明 -->
        <div class="doc-section" v-if="currentChat.instructions && !isPrinting">
          <h2 class="section-title">使用说明</h2>
          <ol class="instruction-list">
            <li v-for="(item, index) in currentChat.instructions" :key="index">{{ item }}</li>
          </ol>
        </div>

        <!-- 功能扩展建议 -->
        <div class="doc-section" v-if="currentChat.suggestions && !isPrinting">
          <h2 class="section-title">功能扩展建议</h2>
          <ol class="suggestion-list">
            <li v-for="(item, index) in currentChat.suggestions" :key="index">{{ item }}</li>
          </ol>
        </div>

        <!-- 底部说明 -->
        <div class="doc-section" v-if="currentChat.description && !isPrinting">
          <p class="desc-text">{{ currentChat.description }}</p>
        </div>
      </section>

      <!-- 交互操作区（点赞等） -->
      <footer class="interaction-bar">
        <button class="icon-btn" @click="handleLike" :disabled="isPrinting">
          <i class="fas fa-thumbs-up"></i>
        </button>
        <button class="icon-btn" @click="handleDislike" :disabled="isPrinting">
          <i class="fas fa-thumbs-down"></i>
        </button>
        <button class="icon-btn" @click="handleRefresh" :disabled="isPrinting">
          <i class="fas fa-sync-alt"></i>
        </button>
      </footer>

      <!-- 对话框区域 - 移至主内容区底部，确保始终可见 -->
      <div class="bottom-bar">
        <div class="input-wrapper">
          <textarea
            v-model="inputValue"
            class="chat-input"
            placeholder="给 DeepSeek 发送消息"
            @keyup.enter="sendMessage"
            :disabled="isPrinting"
            rows="4"
          ></textarea>
        </div>
        <div class="action-icons">
          <button class="icon-btn" @click="handleThinking" :disabled="isPrinting">
            <i class="fas fa-brain"></i> 深度思考 (R1)
          </button>
          <button class="icon-btn" @click="handleWebSearch" :disabled="isPrinting">
            <i class="fas fa-globe"></i> 联网搜索
          </button>
          <button class="icon-btn send-btn" @click="sendMessage" :disabled="isPrinting">
            <i class="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

// 定义对话数据结构
interface ChatItem {
  key: string
  title: string
  content: string // 主要对话内容（用于打字效果）
  code?: string // 代码块内容
  instructions?: string[] // 使用说明
  suggestions?: string[] // 功能建议
  description?: string // 底部说明
}

// 模拟对话数据
const todayChats = ref<ChatItem[]>([
  {
    key: 'music-management',
    title: 'Music Management and Category Editing Interface',
    content:
      '您好！音乐管理和分类编辑界面可以帮助您更好地组织和管理音乐库。这个界面通常包含音乐列表展示、分类创建与编辑、音乐搜索和过滤等功能。您可以根据自己的需求自定义分类体系，让音乐管理更加高效和个性化。',
    code: 'body {\n  background-color: #f5f5f5;\n}\n\n.music-library {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));\n  gap: 20px;\n  padding: 20px;\n}\n\n.category-editor {\n  margin: 20px;\n  padding: 15px;\n  background-color: white;\n  border-radius: 8px;\n}',
    instructions: [
      '创建以上所有组件文件',
      '在您的主应用入口文件中导入并使用 LoginPage 组件',
      '根据需要调整样式和交互逻辑'
    ],
    suggestions: [
      '可以添加表单验证功能',
      '可以添加路由跳转逻辑',
      '可以添加国际化支持',
      '可以添加主题切换功能',
      '可以集成实际的登录 API'
    ],
    description:
      '这个实现遵循了 Vue3 的 Composition API 风格，使用了 <script setup> 语法，组件结构清晰，样式隔离良好，便于维护和扩展。'
  }
])

const sevenDaysChats = ref<ChatItem[]>([
  {
    key: 'exec-cmd',
    title: "await ff.exec(['-', ...])",
    content:
      '在使用ffmpeg进行视频处理时，await ff.exec()是一个常用的方法。这个方法接受一个命令参数数组，可以执行各种ffmpeg命令，比如视频格式转换、剪辑、添加水印等。使用await可以等待命令执行完成，再进行后续操作。'
  },
  {
    key: 'ffmpeg-issue',
    title: 'ffmpeg 不支持 drawtext',
    content:
      '如果ffmpeg不支持drawtext滤镜，通常是因为在编译ffmpeg时没有启用相应的模块。您需要重新编译ffmpeg，并确保添加了--enable-libfreetype选项，这样才能使用drawtext功能在视频上添加文字。'
  },
  {
    key: 'ffmpeg-bug',
    title: 'FFmpeg 字幕添加问题排查与改进',
    content:
      'FFmpeg添加字幕时常见的问题包括字幕不同步、格式不支持等。排查时可以检查字幕文件编码、时间戳格式，确保使用正确的滤镜参数。改进方案包括使用更稳定的字幕格式，或在添加前先转换字幕文件。'
  }
])

const thirtyDaysChats = ref<ChatItem[]>([
  {
    key: 'form-validate',
    title: 'form 验证规则，必须 0-100 的整数',
    content:
      '表单验证中要求输入0-100的整数，可以使用正则表达式/^([1-9]\d?|100|0)$/进行验证。在Vue中，您可以在表单验证规则中添加自定义验证函数，确保输入符合要求。'
  },
  {
    key: 'websocket',
    title: 'Vue 框架中 WebSocket 连接实现',
    content:
      '在Vue框架中实现WebSocket连接，可以创建一个WebSocket服务类，在需要的组件中引入并使用。通常在created钩子中建立连接，在beforeUnmount钩子中关闭连接，通过事件监听处理收到的消息。'
  },
  {
    key: 'echarts-guide',
    title: 'Vue3 封装 ECharts 组件指南',
    content:
      'Vue3中封装ECharts组件，可以使用ref获取DOM元素，在onMounted钩子中初始化图表。通过watch监听数据变化，实现图表的动态更新。封装时应提供灵活的配置项，让组件具有更好的复用性。'
  }
])

// 侧边栏显示状态
const isSidebarVisible = ref(true)

// 当前选中的对话
const currentChatKey = ref<string>('music-management')
// 输入框内容
const inputValue = ref('')
// 显示的文本（用于打字效果）
const displayText = ref('')
// 定时器
let timer: NodeJS.Timeout | null = null
// 是否正在打印
const isPrinting = ref(false)

// 计算当前激活的对话内容
const currentChat = computed<ChatItem>(() => {
  return (
    todayChats.value.find(item => item.key === currentChatKey.value) ||
    sevenDaysChats.value.find(item => item.key === currentChatKey.value) ||
    thirtyDaysChats.value.find(item => item.key === currentChatKey.value) || {
      key: '',
      title: '未知对话',
      content: ''
    }
  )
})

// 打字效果实现
const printText = (text: string) => {
  if (timer) clearInterval(timer)

  isPrinting.value = true
  displayText.value = ''
  let index = 0

  timer = setInterval(() => {
    if (index < text.length) {
      displayText.value += text[index]
      index++
      scrollToBottom()
    } else {
      clearInterval(timer as NodeJS.Timeout)
      isPrinting.value = false
      timer = null
    }
  }, 30)
}

// 自动滚动到底部
const scrollToBottom = () => {
  const content = document.querySelector('.content-wrapper')
  if (content) {
    content.scrollTop = content.scrollHeight
  }
}

// 切换对话
const switchChat = (key: string) => {
  if (key === currentChatKey.value) return

  currentChatKey.value = key
  if (timer) {
    clearInterval(timer)
    timer = null
  }
  printText(currentChat.value.content)
}

// 开启新对话
const handleNewChat = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }

  const newKey = `new-chat-${Date.now()}`
  const newChat: ChatItem = {
    key: newKey,
    title: '新对话',
    content: '请输入您的问题，我会尽力为您解答...'
  }

  todayChats.value.unshift(newChat)
  currentChatKey.value = newKey
  displayText.value = ''
  isPrinting.value = false
  inputValue.value = ''
}

// 发送消息
const sendMessage = () => {
  if (!inputValue.value.trim() || isPrinting.value) return

  const userMessage = inputValue.value.trim()
  inputValue.value = ''

  isPrinting.value = true
  displayText.value = ''

  // 简单的模拟回复逻辑
  let reply = ''
  if (userMessage.includes('音乐')) {
    reply =
      '您提到了音乐相关的内容。音乐管理系统通常需要考虑分类、检索和播放功能。您可以使用数据库存储音乐信息，前端实现友好的交互界面。'
  } else if (userMessage.includes('代码')) {
    reply =
      '关于代码实现，建议您采用模块化的设计思想，将不同功能拆分为独立组件。这样既便于维护，也有利于团队协作开发。'
  } else {
    reply = `您问的是"${userMessage}"。对于这个问题，我的建议是：1. 明确需求；2. 设计方案；3. 逐步实现；4. 测试优化。如果您需要更具体的帮助，可以提供更多细节。`
  }

  // 更新当前对话的内容
  const currentIndex = todayChats.value.findIndex(item => item.key === currentChatKey.value)
  if (currentIndex !== -1) {
    todayChats.value[currentIndex].content = reply
    todayChats.value[currentIndex].title =
      userMessage.length > 20 ? userMessage.substring(0, 20) + '...' : userMessage
  }

  // 延迟一段时间再开始打字，模拟思考过程
  setTimeout(() => {
    printText(reply)
  }, 800)
}

// 重新生成
const regenerate = () => {
  printText(currentChat.value.content)
}

// 改写
const rewrite = () => {
  let rewritten = ''

  if (currentChat.value.key === 'music-management') {
    rewritten =
      '音乐管理与分类编辑界面是音乐应用的核心功能之一。它允许用户按照自己的喜好和需求，对音乐进行分类、标记和整理。通过直观的界面设计，用户可以轻松创建播放列表、编辑歌曲信息、按风格或艺术家筛选音乐，从而提升音乐体验。'
  } else {
    rewritten =
      currentChat.value.content
        .replace(/您/g, '你')
        .replace(/可以/g, '能够')
        .replace(/建议/g, '提议') + ' 以上是改写后的内容，更简洁明了。'
  }

  printText(rewritten)
}

// 复制功能
const handleCopy = () => {
  if (displayText.value) {
    navigator.clipboard
      .writeText(displayText.value)
      .then(() => alert('内容已复制到剪贴板'))
      .catch(err => console.error('复制失败:', err))
  } else if (currentChat.value.code) {
    navigator.clipboard
      .writeText(currentChat.value.code)
      .then(() => alert('代码已复制到剪贴板'))
      .catch(err => console.error('复制失败:', err))
  }
}

// 下载功能
const handleDownload = () => {
  let content = displayText.value || currentChat.value.code || ''
  if (!content) return

  const blob = new Blob([content], { type: 'text/plain' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${currentChat.value.title.replace(/\s+/g, '-')}.txt`
  link.click()
  URL.revokeObjectURL(link.href)
}

// 点赞/点踩/刷新
const handleLike = () => alert('感谢您的认可！😊')
const handleDislike = () => alert('很抱歉没能满足您的期望，我们会继续改进！🙏')
const handleRefresh = () => {
  printText(currentChat.value.content)
}

// 深度思考/联网搜索
const handleThinking = () => {
  alert('正在进行深度思考...\n（模拟功能）')
}
const handleWebSearch = () => {
  alert('正在进行联网搜索...\n（模拟功能）')
}

// 切换侧边栏显示/隐藏
const toggleSidebar = () => {
  isSidebarVisible.value = !isSidebarVisible.value
}

// 组件挂载时初始化
onMounted(() => {
  printText(currentChat.value.content)
})

// 组件销毁前清除定时器
onBeforeUnmount(() => {
  if (timer) {
    clearInterval(timer)
  }
})
</script>

<style lang="scss" scoped>
.ai-dialog-container {
  display: flex;
  flex-wrap: wrap;
  height: 100vh;
  margin: 0;
  border-radius: 0;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  font-family: 'Segoe UI', 'Microsoft YaHei', sans-serif;
  color: #333;

  // 左侧侧边栏（可折叠）
  .dialog-sidebar {
    width: 260px;
    background-color: #fff;
    border-right: 1px solid #eee;
    display: flex;
    flex-direction: column;
    transition: all 0.3s ease;
    position: relative;

    &.sidebar-hidden {
      width: 0;
      overflow: hidden;
    }

    .toggle-btn {
      position: absolute;
      right: -15px;
      top: 20px;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background-color: white;
      border: 1px solid #eee;
      color: #888;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
      z-index: 10;
      transition: all 0.2s;

      &:hover {
        background-color: #f5f7fa;
        color: #0078ff;
      }
    }

    .sidebar-content {
      flex: 1;
      display: flex;
      flex-direction: column;

      .sidebar-header {
        padding: 20px;
        border-bottom: 1px solid #eee;
        display: flex;
        flex-direction: column;
        gap: 12px;

        .logo {
          font-size: 20px;
          font-weight: bold;
          color: #0078ff;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;

          &::before {
            content: '🤖';
            font-size: 1.2em;
          }
        }

        .new-chat-btn {
          padding: 8px 12px;
          background-color: #0078ff;
          color: #fff;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          align-self: flex-start;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 6px;

          &:hover {
            background-color: #005ee6;
            transform: translateY(-1px);
          }

          &:active {
            transform: translateY(0);
          }
        }
      }

      .chat-list {
        flex: 1;
        padding: 10px 0;
        overflow-y: auto;

        &::-webkit-scrollbar {
          width: 5px;
        }

        &::-webkit-scrollbar-track {
          background: transparent;
        }

        &::-webkit-scrollbar-thumb {
          background: #ddd;
          border-radius: 3px;
        }

        .chat-group {
          margin: 10px 20px;

          .group-title {
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #999;
            margin-bottom: 8px;
            padding-left: 10px;
          }

          .chat-items {
            list-style: none;
            padding: 0;
            margin: 0;

            .chat-item {
              padding: 10px;
              margin-bottom: 4px;
              cursor: pointer;
              border-radius: 6px;
              color: #555;
              font-size: 14px;
              transition: all 0.2s;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;

              &:hover {
                background-color: #f8f9fa;
                transform: translateX(2px);
              }

              &.active {
                background-color: #e9f1ff;
                color: #0078ff;
                font-weight: 500;
              }
            }
          }
        }
      }

      .sidebar-footer {
        padding: 20px;
        border-top: 1px solid #eee;
        display: flex;
        flex-direction: column;
        gap: 10px;

        .download-app-btn {
          padding: 8px 12px;
          background-color: #fff;
          color: #0078ff;
          border: 1px solid #0078ff;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s;
          font-size: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;

          &:hover {
            background-color: #0078ff;
            color: #fff;
          }

          .new-tag {
            background-color: #ff4d4f;
            color: #fff;
            font-size: 10px;
            padding: 1px 4px;
            border-radius: 3px;
            margin-left: 2px;
          }
        }

        .user-info {
          font-size: 14px;
          color: #666;
          padding: 8px 12px;
          border-radius: 6px;
          background-color: #f5f7fa;
          text-align: center;
          cursor: pointer;
          transition: background-color 0.2s;

          &:hover {
            background-color: #eef2f7;
          }
        }
      }
    }
  }

  // 右侧主内容区
  .dialog-main {
    flex: 1;
    background-color: #f9f9f9;
    display: flex;
    flex-direction: column;
    padding: 20px;
    overflow-y: auto;
    transition: all 0.3s ease;
    position: relative; /* 为了让底部输入框正确定位 */

    &.full-width {
      margin-left: 0;
    }

    .show-sidebar-btn {
      position: absolute;
      left: 10px;
      top: 20px;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background-color: white;
      border: 1px solid #eee;
      color: #888;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
      z-index: 10;
      transition: all 0.2s;

      &:hover {
        background-color: #f5f7fa;
        color: #0078ff;
      }
    }

    &::-webkit-scrollbar {
      width: 8px;
    }

    &::-webkit-scrollbar-track {
      background: #f1f1f1;
      border-radius: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background: #ccc;
      border-radius: 4px;
    }

    &::-webkit-scrollbar-thumb:hover {
      background: #aaa;
    }

    .main-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      padding-bottom: 15px;
      border-bottom: 1px solid #eee;

      .page-title {
        font-size: 20px;
        color: #333;
        margin: 0;
        font-weight: 600;
      }

      .action-buttons {
        display: flex;
        gap: 10px;

        .copy-btn,
        .download-btn {
          padding: 8px 16px;
          border: 1px solid #ddd;
          border-radius: 6px;
          background-color: #fff;
          cursor: pointer;
          transition: all 0.2s;
          font-size: 14px;
          display: flex;
          align-items: center;
          gap: 6px;

          &:hover {
            border-color: #0078ff;
            color: #0078ff;
            background-color: #f0f7ff;
          }

          &:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            &:hover {
              border-color: #ddd;
              color: #333;
              background-color: #fff;
            }
          }
        }
      }
    }

    // 内容展示区
    .content-wrapper {
      display: flex;
      flex-direction: column;
      gap: 20px;
      flex: 1;
      margin-bottom: 20px; /* 与底部输入框保持距离 */
    }

    .message-section {
      background-color: #fff;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
      flex: 1;
    }

    .message-bubble {
      display: flex;
      gap: 12px;

      .avatar {
        width: 40px;
        height: 40px;
        border-radius: 8px;
        background-color: #0078ff;
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        font-size: 18px;
      }

      .message-content {
        flex: 1;

        .message-text {
          line-height: 1.8;
          font-size: 15px;
          color: #444;
          padding: 10px 0;
        }

        .typing-indicator {
          display: flex;
          gap: 4px;
          padding: 10px 0;

          .dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background-color: #0078ff;
            animation: typing 1.4s infinite ease-in-out both;
          }

          .dot:nth-child(1) {
            animation-delay: -0.32s;
          }
          .dot:nth-child(2) {
            animation-delay: -0.16s;
          }
        }
      }
    }

    .function-buttons {
      display: flex;
      gap: 12px;
      justify-content: flex-start;

      .func-btn {
        padding: 10px 20px;
        border-radius: 6px;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s ease;
        display: flex;
        align-items: center;
        gap: 6px;
        border: none;

        &:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }
      }

      .regenerate-btn {
        background-color: #fff;
        color: #0078ff;
        border: 1px solid #0078ff;

        &:hover {
          background-color: #f0f7ff;
          transform: translateY(-2px);
          box-shadow: 0 2px 5px rgba(0, 120, 255, 0.1);
        }
      }

      .rewrite-btn {
        background-color: #0078ff;
        color: #fff;

        &:hover {
          background-color: #005ee6;
          transform: translateY(-2px);
          box-shadow: 0 2px 5px rgba(0, 120, 255, 0.2);
        }
      }
    }

    .code-block {
      background-color: #fff;
      border: 1px solid #eee;
      border-radius: 8px;
      padding: 16px;
      transition:
        transform 0.2s,
        box-shadow 0.2s;

      &:hover {
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      }

      .code-lang {
        display: inline-block;
        padding: 4px 8px;
        background-color: #f1f1f1;
        color: #666;
        border-radius: 4px;
        margin-bottom: 12px;
        font-size: 12px;
        font-weight: 500;
      }

      pre {
        margin: 0;
        overflow-x: auto;
        padding: 10px 0;

        &::-webkit-scrollbar {
          height: 6px;
        }

        &::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 3px;
        }

        &::-webkit-scrollbar-thumb {
          background: #ccc;
          border-radius: 3px;
        }

        code {
          font-family: 'Fira Code', 'Consolas', monospace;
          font-size: 14px;
          white-space: pre;
          color: #333;
          line-height: 1.5;
        }
      }
    }

    .doc-section {
      background-color: #fff;
      border: 1px solid #eee;
      border-radius: 8px;
      padding: 20px;
      transition:
        transform 0.2s,
        box-shadow 0.2s;

      &:hover {
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      }

      .section-title {
        font-size: 16px;
        color: #333;
        margin: 0 0 16px 0;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 8px;

        &::before {
          content: '';
          width: 4px;
          height: 16px;
          background-color: #0078ff;
          border-radius: 2px;
        }
      }

      .instruction-list,
      .suggestion-list {
        margin: 0;
        padding-left: 24px;
        line-height: 1.8;
        color: #555;

        li {
          margin-bottom: 8px;
          position: relative;

          &::marker {
            color: #0078ff;
            font-weight: bold;
          }
        }
      }

      .desc-text {
        line-height: 1.8;
        color: #555;
        margin: 0;
      }
    }

    .interaction-bar {
      display: flex;
      gap: 15px;
      padding: 15px 0;
      margin-top: 10px;
      border-top: 1px solid #eee;

      .icon-btn {
        background: none;
        border: none;
        color: #666;
        font-size: 18px;
        cursor: pointer;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;

        &:hover {
          background-color: #e9e9e9;
          color: #0078ff;
        }

        &:disabled {
          opacity: 0.5;
          cursor: not-allowed;

          &:hover {
            background-color: transparent;
            color: #666;
          }
        }
      }
    }

    // 底部输入栏 - 增高的textarea
    .bottom-bar {
      width: calc(100% - 40px); // 减去padding
      padding: 15px;
      background-color: #fff;
      border: 1px solid #eee;
      border-radius: 8px;
      display: flex;
      align-items: flex-start; // 顶部对齐，适应textarea高度
      gap: 15px;
      margin-top: auto; // 推到容器底部
      box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.03);
      min-height: 120px; // 确保有足够高度

      .input-wrapper {
        flex: 1;

        .chat-input {
          width: 100%;
          padding: 16px 18px;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 15px;
          transition: all 0.2s;
          outline: none;
          font-family: inherit;
          resize: vertical; // 允许用户调整高度
          min-height: 90px; // 设置最小高度
          line-height: 1.6; // 改善多行文本可读性

          &:focus {
            border-color: #0078ff;
            box-shadow: 0 0 0 3px rgba(0, 120, 255, 0.1);
          }

          &:disabled {
            background-color: #f9f9f9;
            cursor: not-allowed;
          }
        }
      }

      .action-icons {
        display: flex;
        align-items: flex-end; // 底部对齐
        gap: 10px;
        padding-bottom: 12px; // 与textarea底部对齐

        .icon-btn {
          background: none;
          border: none;
          color: #666;
          cursor: pointer;
          padding: 8px 12px;
          border-radius: 6px;
          font-size: 14px;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s;

          &:hover {
            background-color: #f0f7ff;
            color: #0078ff;
          }

          &.send-btn {
            background-color: #0078ff;
            color: #fff;

            &:hover {
              background-color: #005ee6;
            }
          }

          &:disabled {
            opacity: 0.6;
            cursor: not-allowed;

            &:hover {
              background-color: transparent;
              color: #666;

              &.send-btn {
                background-color: #0078ff;
                color: #fff;
              }
            }
          }
        }
      }
    }
  }
}

// 打字动画
@keyframes typing {
  0% {
    transform: scale(0);
  }
  50% {
    transform: scale(1);
  }
  100% {
    transform: scale(0);
  }
}

// 响应式设计
@media (max-width: 768px) {
  .ai-dialog-container {
    margin: 0;
    height: 100vh;

    .dialog-sidebar {
      width: 100%;
      height: auto;
      border-right: none;
      border-bottom: 1px solid #eee;
      position: absolute;
      z-index: 100;
      max-height: 100vh;

      &.sidebar-hidden {
        transform: translateX(-100%);
        width: 260px;
      }

      .toggle-btn {
        right: 15px;
        top: 15px;
      }

      .chat-list {
        max-height: 200px;
      }
    }

    .dialog-main {
      width: 100%;
      height: 100vh;
      padding: 15px;
    }

    .bottom-bar {
      flex-direction: column;
      align-items: stretch;
      gap: 10px;

      .action-icons {
        justify-content: flex-end;
        padding-bottom: 0;
      }
    }
  }
}

@media (max-width: 480px) {
  .main-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;

    .action-buttons {
      width: 100%;
      justify-content: space-between;
    }
  }

  .function-buttons {
    flex-direction: column;
  }

  .func-btn {
    width: 100%;
    justify-content: center;
  }

  .action-icons {
    .icon-btn {
      padding: 6px;

      span {
        display: none;
      }
    }
  }
}
</style>
