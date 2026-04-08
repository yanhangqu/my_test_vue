<template>
  <div class="star-detail-modal" v-if="visible">
    <!-- Modal overlay -->
    <div class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <!-- Close button -->
        <button class="close-button" @click="closeModal">×</button>

        <!-- Header -->
        <div class="modal-header">
          <h3 class="modal-title">星币详情</h3>
        </div>

        <!-- <div class="balance-section">
          <div class="balance-item">
            <div class="label">星币详情</div>
            <div class="value">100</div>
          </div>

          <div class="operator">=</div>

          <div class="balance-item">
            <div class="label">购买会员星币</div>
            <div class="value">100</div>
          </div>

          <div class="operator">+</div>

          <div class="balance-item">
            <div class="label">充值星币</div>
            <div class="value">0</div>
          </div>

          <div class="operator">+</div>

          <div class="balance-item">
            <div class="label">赠送星币</div>
            <div class="value">0</div>
          </div>
        </div> -->

        <!-- Tabs -->
        <div class="tabs">
          <button
            class="tab-button"
            :class="{ active: activeTab === 'all' }"
            @click="handleTabClick('all')"
          >
            全部
          </button>
          <button
            class="tab-button"
            :class="{ active: activeTab === 'consumption' }"
            @click="handleTabClick('consumption')"
          >
            消耗
          </button>
          <button
            class="tab-button"
            :class="{ active: activeTab === 'income' }"
            @click="handleTabClick('income')"
          >
            获得
          </button>
        </div>
        <div class="transaction-list">
          <div
            v-for="(item, index) in filteredTransactionList"
            :key="index"
            class="transaction-item"
          >
            <div class="transaction-info">
              <div class="transaction-title">{{ item.description }}</div>
              <div class="transaction-time">{{ item.createTime }}</div>
            </div>
            <div class="transaction-amount">{{ item.coin }}</div>
          </div>
        </div>
        <div class="footer-note">亲，现在仅展示近一个月的明细内容，数据更新获取会有延时</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { getStarRecords } from '@/api/member'
const transactionList = ref([])
interface Props {
  visible: boolean
}
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
})
const activeTab = ref('all')
const handleTabClick = (tabType: string) => {
  activeTab.value = tabType
}
const filteredTransactionList = computed(() => {
  if (activeTab.value === 'all') {
    return transactionList.value
  } else if (activeTab.value === 'consumption') {
    return transactionList.value.filter(item => item.type === 1)
  } else if (activeTab.value === 'income') {
    return transactionList.value.filter(item => item.type === 2 || item.type === 3)
  }
  return transactionList.value
})
watch(
  () => props.visible,
  async value => {
    if (value) {
      const { info } = await getStarRecords()
      transactionList.value = [...info.records]
    }
  }
)

// Define emits for the modal
const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'confirm', value: boolean): void
}>()

// Close modal function
const closeModal = () => {
  emit('confirm', false)
}
</script>

<style scoped lang="scss">
.star-detail-modal {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  right: 0;
  bottom: 0;
  z-index: 9999;
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal-overlay {
  /* position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px); */
}

.modal-content {
  width: 720px;
  height: 620px;
  background: #08121d;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  box-sizing: border-box;
  position: relative;
  &::before {
    content: '';
    position: absolute;
    top: -1px;
    left: -1px;
    right: -1px;
    bottom: -1px;
    background: linear-gradient(90deg, #b322fd 0%, #1aeef3 100%);
    border-radius: 12px;
    z-index: -1;
    pointer-events: none;
  }
}

.close-button {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 32px;
  height: 32px;
  background: transparent;
  border: none;
  color: #fff;
  font-size: 24px;
  cursor: pointer;
  border-radius: 50%;
  transition: all 0.2s ease;
}

.close-button:hover {
  background: rgba(255, 255, 255, 0.1);
}

.modal-header {
  margin-bottom: 20px;
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  line-height: 1.4;
  background: linear-gradient(90deg, #43e97b 0%, #38f9d7 100%);
  background-clip: text;
  color: transparent;
}

.modal-subtitle {
  font-size: 14px;
  color: #b3b3b3;
  margin: 8px 0 0;
  line-height: 1.4;
}

.balance-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  padding: 12px;
  border-radius: 8px;
  gap: 12px;
  background: linear-gradient(90deg, #2af598 0%, #009efd 100%);
  background-clip: text;
  color: var(--color-text-transparent);
}

.balance-item {
  text-align: center;
  flex: 1;
}

.balance-item .label {
  font-size: 16px;
  margin-bottom: 4px;
}

.balance-item .value {
  font-size: 18px;
  font-weight: 500;
}

.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  background: var(--color-button-background-transparent);
}

.tab-button {
  flex: 1;
  padding: 10px 0;
  background: transparent;
  border: none;
  background: linear-gradient(180deg, #007adf 0%, #00ecbc 100%);
  background-clip: text;
  color: var(--color-text-transparent);
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s ease;
  border-bottom: 2px solid transparent;
}

.tab-button.active {
  border-bottom: 2px solid #007adf;
}

.transaction-list {
  height: 400px;
  overflow-y: auto;
  margin-bottom: 20px;
}

.transaction-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--color-button-background-transparent);
}

.transaction-item:last-child {
  border-bottom: none;
}

.transaction-info {
  flex: 1;
  color: var(--color-text-title);
}

.transaction-title {
  font-size: 14px;
  margin: 0;
  line-height: 1.4;
}

.transaction-time {
  font-size: 12px;
  margin: 4px 0 0;
}

.transaction-amount {
  font-size: 16px;
  font-weight: bold;
  font-weight: 500;
  background: linear-gradient(90deg, #43e97b 0%, #38f9d7 100%);
  background-clip: text;
  color: var(--color-text-transparent);
  min-width: 60px;
  text-align: right;
}

.footer-note {
  font-size: 12px;
  color: #f77062;
  text-align: center;
  padding: 12px 0;
  margin-top: 16px;
  border-top: 1px solid var(--color-button-background-transparent);
}

/* Responsive adjustments */
@media (max-width: 400px) {
  .modal-content {
    width: calc(100% - 32px);
    padding: 16px;
  }

  .star-balance {
    grid-template-columns: repeat(2, 1fr);
  }

  .transaction-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .transaction-amount {
    font-size: 12px;
    min-width: auto;
    text-align: left;
  }
}
</style>
