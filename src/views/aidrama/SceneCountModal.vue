<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="modal-content">
      <div class="modal-header">
        <h3>设置所有分镜数</h3>
        <button class="close-btn" @click="closeModal">×</button>
      </div>
      <div class="modal-body">
        <p>所有场景的分镜数为</p>
        <div class="input-group">
          <input
            v-model.number="sceneCount"
            type="number"
            min="0"
            placeholder="请输入分镜数"
            class="scene-input"
          />
          <span class="unit">个</span>
        </div>
      </div>
      <div class="modal-footer">
        <button class="cancel-btn" @click="closeModal">取消</button>
        <button class="confirm-btn" @click="confirmSetting">确认</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SceneCountModal',
  data() {
    return {
      sceneCount: 0 // 默认值为0
    }
  },
  methods: {
    closeModal() {
      this.$emit('close')
    },
    confirmSetting() {
      if (this.sceneCount >= 0) {
        this.$emit('confirm', this.sceneCount)
        this.closeModal()
      } else {
        alert('请输入有效的分镜数')
      }
    }
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: #08121d;
  border-radius: 8px;
  width: 320px;
  padding: 24px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.modal-header h3 {
  margin: 0;
  font-size: 20px;
  background: linear-gradient(90deg, #2af598 0%, #009efd 100%);
  background-clip: text;
  color: var(--color-text-transparent);
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: var(--color-text-title);
  padding: 4px;
}

.modal-body {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.modal-body p {
  font-size: 14px;
  color: var(--color-text-title);
  font-size: 18px;
}

.input-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.scene-input {
  max-width: 60px;
  padding: 8px 12px;
  border: 1px solid var(--color-text-title);
  background: none;
  border-radius: 4px;
  font-size: 14px;
  outline: none;
  color: white;
  /* 添加以下样式来隐藏数字输入框的箭头按钮 */
  &::-webkit-outer-spin-button,
  &::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
}
.unit {
  font-size: 14px;
  color: var(--color-text-title);
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.cancel-btn,
.confirm-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  &:hover {
    opacity: 0.8;
  }
}

.cancel-btn {
  background: none;
  color: var(--color-text-primary);
}

.confirm-btn {
  background: linear-gradient(90deg, #2af598 0%, #009efd 100%);
  color: black;
  border-radius: 20px;
}
</style>
