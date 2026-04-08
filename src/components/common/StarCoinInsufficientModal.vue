<template>
  <div v-if="isVisible" class="modal-overlay" @click="closeModal">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h3>星币不足</h3>
        <button class="close-btn" @click="closeModal">×</button>
      </div>
      <div class="modal-body">
        <p>当前星币余额不足，是否立即充值？</p>
      </div>
      <div class="modal-footer">
        <button class="cancel-btn" @click="closeModal">取消</button>
        <button class="confirm-btn" @click="goToRecharge">确认</button>
      </div>
    </div>
  </div>
  <SubscriptionModal v-if="isModalVisible" @close="closeMemberModal" />
</template>

<script setup>
import { ref } from 'vue'
import SubscriptionModal from '@/components/member/SubscriptionModal.vue'
const isVisible = defineModel('visible', { type: Boolean, default: false })
const isModalVisible = ref(false)
const closeModal = () => {
  isVisible.value = false
}
const goToRecharge = () => {
  closeModal()
  isModalVisible.value = true
}
const closeMemberModal = () => {
  isModalVisible.value = false
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  color: var(--color-text-title);
}

.modal-content {
  background: #08121d;
  border-radius: 8px;
  padding: 20px;
  min-width: 300px;
  max-width: 500px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: var(--color-text-title);
}

.modal-body {
  margin-bottom: 20px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.cancel-btn,
.confirm-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.cancel-btn {
  background: none;
}

.confirm-btn {
  background: linear-gradient(90deg, #2af598 0%, #009efd 100%);
  border-radius: 20px;
}
</style>
