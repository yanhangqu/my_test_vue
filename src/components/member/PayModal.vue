<template>
  <div v-if="visible" class="subscription-modal-overlay" @click="closeModal">
    <div class="subscription-modal" @click.stop>
      <div class="modal-header">
        <h2>{{ data.activeText }}订阅恒星包月会员-基础会员</h2>
        <button class="close-button" @click="closeModal">×</button>
      </div>

      <div class="modal-body">
        <div class="content-wrapper">
          <div class="left-section">
            <div class="qr-code-section">
              <img :src="`data:image/png;base64,${qrCodeUrl}`" class="qr-code-image" />
            </div>

            <div class="terms-info">
              <p class="terms-text">支付即表示已同意《恒星AI付费服务协议》</p>
            </div>
          </div>

          <div class="right-section">
            <div class="countdown-section">
              <div class="countdown-display">
                <span class="countdown-number">{{ minutes.toString().padStart(2, '0') }}</span>
                <span class="separator">分</span>
                <span class="countdown-number">{{ seconds.toString().padStart(2, '0') }}</span>
                <span class="separator">秒</span>
              </div>
              <p class="countdown-text">请在倒计时结束前完成支付</p>
            </div>

            <div class="payment-info">
              <span class="payment-label">支付金额：</span>
              <span class="payment-price">{{ data.price }}元</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { getPayCodeApi, getPayStatusApi } from '@/api/member'
import { ElMessage } from 'element-plus'
// Define props
interface Props {
  visible?: boolean
  price?: number
  data: any
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  price: 68,
  data: {}
})

// Define emits
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'timeout'): void
  (e: 'wechat-pay'): void
  (e: 'alipay-pay'): void
}>()

// Reactive data
const minutes = ref<number>(0)
const seconds = ref<number>(59)
const countdownInterval = ref<NodeJS.Timeout | null>(null)
const orderId = ref<string>('')
// 请求支付码
const getPayCode = async () => {
  const params = {
    chargeRuleId: props.data.id,
    coins: props.data.coins,
    days: props.data.days,
    chargePayType: 'WECHAT',
    price: props.data.price
  }
  const { info } = await getPayCodeApi(params)
  orderId.value = info.id
  if (info.base64Url) {
    qrCodeUrl.value = info.base64Url
    startCountdown()
  }
  // 开始轮询订单状态
  startPollingOrderStatus()
}
const qrCodeUrl = ref('')

// 定义订单状态轮询相关的响应式变量
const pollingInterval = ref<NodeJS.Timeout | null>(null)
const isPolling = ref<boolean>(false)

// 轮询订单状态的方法
const startPollingOrderStatus = () => {
  if (pollingInterval.value) {
    clearInterval(pollingInterval.value)
  }
  isPolling.value = true
  // 每2秒轮询一次
  pollingInterval.value = setInterval(async () => {
    try {
      const { info } = await getPayStatusApi({ id: orderId.value })
      if (info.status === 1) {
        stopPollingOrderStatus()
        handleOrderSuccess(info)
      }
      if (info.status === 3) {
        stopPollingOrderStatus()
        handleOrderFailure(info)
      }
    } catch (error) {
      console.error('轮询订单状态失败:', error)
    }
  }, 2000) // 2秒轮询一次
}

// 停止轮询的方法
const stopPollingOrderStatus = () => {
  if (pollingInterval.value) {
    clearInterval(pollingInterval.value)
    pollingInterval.value = null
  }
  isPolling.value = false
}

// 订单成功处理
const handleOrderSuccess = (response: any) => {
  console.log('订单支付成功:', response)
  emit('order-success', response)
  ElMessage.success('支付成功！')
}

// 订单失败处理
const handleOrderFailure = (response: any) => {
  console.log('订单支付失败:', response)
  emit('order-success', response)
  ElMessage.error('支付失败！')
}

// 在组件销毁前清除轮询
onBeforeUnmount(() => {
  stopPollingOrderStatus()
})
// Methods
const startCountdown = () => {
  countdownInterval.value = setInterval(() => {
    if (seconds.value === 0) {
      if (minutes.value === 0) {
        // Countdown finished
        if (countdownInterval.value) {
          emit('order-success')
          clearInterval(countdownInterval.value)
        }
        emit('timeout')
        return
      }
      minutes.value--
      seconds.value = 59
    } else {
      seconds.value--
    }
  }, 1000)
}

const closeModal = () => {
  if (countdownInterval.value) {
    clearInterval(countdownInterval.value)
  }
  emit('close')
}

const handleWeChatPay = () => {
  emit('wechat-pay')
  closeModal()
}

const handleAliPay = () => {
  emit('alipay-pay')
  closeModal()
}

// Lifecycle hooks
onMounted(() => {
  if (props.visible) {
    startCountdown()
  }
})

onBeforeUnmount(() => {
  if (countdownInterval.value) {
    clearInterval(countdownInterval.value)
  }
})

// Watchers
watch(
  () => props.visible,
  newVal => {
    if (newVal) {
      // Reset countdown when modal becomes visible
      minutes.value = 4
      seconds.value = 59
      getPayCode()
    } else {
      if (countdownInterval.value) {
        clearInterval(countdownInterval.value)
      }
    }
  }
)
</script>

<style scoped lang="scss">
.subscription-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.subscription-modal {
  background: #08121d;
  border-radius: 10px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 5px 20px #0000004d;
  overflow: hidden;
}

.modal-header {
  padding: 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h2 {
    margin: 0;
    color: #e6007a;
    font-size: 18px;
  }
}

.close-button {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    color: #333;
  }
}

.modal-body {
  padding: 20px;
}

.content-wrapper {
  text-align: center;
  display: flex;
  align-items: top;
  color: white;
}

.qr-code-section {
  margin-bottom: 20px;
  width: 200px;
  height: 200px;
}

.qr-code-image {
  width: 200px;
  height: 200px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.countdown-section {
  margin-bottom: 20px;
}

.countdown-display {
  display: flex;
  align-items: center;
  font-size: 24px;
  font-weight: bold;
  color: #e33c64;
  margin-bottom: 8px;
}

.countdown-number {
  text-align: center;
}

.separator {
  font-size: 14px;
  color: white;
}

.countdown-text {
  font-size: 14px;
}

.payment-info {
  margin-bottom: 20px;
}

.payment-label {
  font-size: 14px;
  margin: 0;
}

.payment-price {
  font-size: 24px;
  font-weight: bold;
  color: #00b359;
  margin: 5px 0 0;
}

.payment-methods {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.payment-button {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;

  &.wechat {
    background-color: #00b359;
    color: white;
  }

  &.alipay {
    background-color: #007aff;
    color: white;
  }

  &:hover {
    opacity: 0.9;
    transform: translateY(-1px);
  }
}

.terms-info {
  margin-top: 10px;
}

.terms-text {
  font-size: 12px;
  text-align: center;
}
</style>
