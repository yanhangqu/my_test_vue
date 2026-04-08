<template>
  <div class="dialog-container">
    <div class="dialog-header">
      <div class="dialog-title"><i class="fas fa-robot"></i> AI 助手</div>
      <div class="dialog-status" :class="{ active: isPrinting }">
        <span v-if="isPrinting">正在输入...</span>
        <span v-else>输入完成</span>
      </div>
    </div>

    <div class="dialog-content">
      <div class="message-bubble">
        <div class="avatar">
          <i class="fas fa-comment-dots"></i>
        </div>
        <div class="message-text">{{ displayText }}</div>
      </div>
    </div>

    <div class="btn-group">
      <button class="btn regenerate-btn" @click="regenerate" :disabled="isPrinting">
        <i class="fas fa-sync-alt"></i> 重新生成
      </button>
      <button class="btn rewrite-btn" @click="rewrite" :disabled="isPrinting">
        <i class="fas fa-pen"></i> 改写
      </button>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      originText:
        '您好！我是您的AI助手，很高兴为您服务。如果您有任何问题或需求，请随时告诉我，我会尽力为您提供帮助和解答。',
      displayText: '',
      timer: null,
      isPrinting: false
    }
  },
  mounted() {
    this.printText(this.originText)
  },
  methods: {
    printText(text) {
      this.isPrinting = true
      let index = 0
      // 清除可能存在的定时器
      if (this.timer) clearInterval(this.timer)

      this.timer = setInterval(() => {
        if (index < text.length) {
          this.displayText += text[index]
          index++
          // 自动滚动到底部
          this.$nextTick(() => {
            const content = this.$el.querySelector('.dialog-content')
            content.scrollTop = content.scrollHeight
          })
        } else {
          clearInterval(this.timer)
          this.isPrinting = false
        }
      }, 50) // 打字速度，数值越小越快
    },
    regenerate() {
      this.displayText = ''
      this.printText(this.originText)
    },
    rewrite() {
      // 模拟改写内容
      const newText =
        '您好！我是智能助手，随时为您提供帮助。无论您有什么疑问、需求或想法，都可以跟我说，我会全力以赴为您解答和服务。'
      this.displayText = ''
      this.printText(newText)
    }
  },
  beforeDestroy() {
    // 组件销毁前清除定时器
    if (this.timer) clearInterval(this.timer)
  }
}
</script>

<style scoped>
.dialog-container {
  width: 100%;
  max-width: 600px;
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
  margin: 20px auto;
}

.dialog-container:hover {
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
}

.dialog-header {
  padding: 16px 20px;
  background-color: #f5f7fa;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dialog-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
}

.dialog-title i {
  color: #4285f4;
}

.dialog-status {
  font-size: 14px;
  color: #666;
  display: flex;
  align-items: center;
  gap: 6px;
}

.dialog-status.active {
  color: #4285f4;
}

.dialog-status.active::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #4285f4;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
  100% {
    opacity: 1;
  }
}

.dialog-content {
  padding: 20px;
  min-height: 180px;
  max-height: 400px;
  overflow-y: auto;
  line-height: 1.8;
  font-size: 15px;
  color: #444;
  background-color: #fafafa;
}

.message-bubble {
  display: flex;
  gap: 12px;
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background-color: #4285f4;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.message-text {
  flex-grow: 1;
  white-space: pre-wrap;
  word-break: break-word;
}

.btn-group {
  padding: 16px 20px;
  background-color: #f5f7fa;
  border-top: 1px solid #eee;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.btn {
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
}

.regenerate-btn {
  background-color: #ffffff;
  color: #4285f4;
  border: 1px solid #4285f4;
}

.regenerate-btn:hover {
  background-color: #f0f7ff;
}

.rewrite-btn {
  background-color: #4285f4;
  color: #ffffff;
}

.rewrite-btn:hover {
  background-color: #3367d6;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 滚动条美化 */
.dialog-content::-webkit-scrollbar {
  width: 6px;
}

.dialog-content::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.dialog-content::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 3px;
}

.dialog-content::-webkit-scrollbar-thumb:hover {
  background: #aaa;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .dialog-container {
    margin: 10px;
    border-radius: 8px;
  }

  .dialog-header,
  .dialog-content,
  .btn-group {
    padding: 12px 16px;
  }

  .btn {
    padding: 8px 16px;
    font-size: 13px;
  }
}
</style>
