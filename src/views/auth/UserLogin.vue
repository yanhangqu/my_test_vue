<!-- UserLogin.vue -->
<template>
  <div class="login-container">
    <!-- 左侧背景图 -->
    <div class="login-left">
      <div class="video-modal"></div>
      <video :src="bgVideo" autoplay muted loop width="100%" height="100%" class="bg-image" />
      <img :src="bgImage" alt="Background" class="bg-image" />
    </div>

    <!-- 右侧登录表单 -->
    <div class="login-right">
      <div class="inner">
        <div class="login-header">
          <h1 class="title">恒星AI 欢迎登录!</h1>
        </div>

        <div class="login-tabs">
          <button class="tab-button active" @click="activeTab = 'phone'">手机登录</button>
          <!-- <button class="tab-button" @click="activeTab = 'scan'">扫码登录</button> -->
        </div>

        <el-form
          @submit.prevent="handleLogin"
          v-if="activeTab === 'phone'"
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
        >
          <!-- 手机号输入 -->
          <div class="input-group">
            <div class="country-code">
              <span>+86</span>
            </div>
            <input
              type="tel"
              v-model="loginForm.mobile"
              placeholder="请输入手机号"
              required
              @blur="validatePhone"
            />
          </div>

          <!-- 验证码输入 -->
          <div class="input-group">
            <input type="text" v-model="loginForm.code" placeholder="请输入验证码" required />
            <button
              class="get-code-btn"
              :disabled="!isPhoneValid || isCounting"
              @click.prevent="getVerificationCode"
            >
              {{ codeBtnText }}
            </button>
          </div>

          <!-- 协议提示 -->
          <div class="agreement">
            登录即代表同意
            <a
              target="_blank"
              href="https://protocol-b.starfilmai.com/hengxing_user_service.html"
              class="link"
              >《用户协议》</a
            >
            和
            <a
              target="_blank"
              href="https://protocol-b.starfilmai.com/app_secret_agreement.html"
              class="link"
              >《隐私政策》</a
            >
          </div>

          <!-- 登录按钮 -->
          <button type="submit" class="login-btn">立即创作</button>
        </el-form>
        <!-- 扫码登录区域（可选） -->
        <div v-else class="form-content">
          <div class="qr-code-container">
            <div class="qr-code-placeholder">
              <i class="icon-qrcode"></i>
              <p>扫码登录</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import loginBg from '@/assets/images/login-bg.png' // 使用 import 方式
import loginVideo from '@/assets/images/login-video.mp4'
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { sendSmsCode, loginByPhone } from '@/api/user'
import fingerprintService from '@/services/fingerprint'

const router = useRouter()
const userStore = useUserStore()
// 数据定义
const activeTab = ref<'phone' | 'scan'>('phone')
const bgImage = ref<string>(loginBg) // 替换为实际图片路径
const bgVideo = ref<string>(loginVideo)
// 登录表单
const loginForm = reactive({
  mobile: '',
  code: '',
  deviceId: ''
})

// 表单验证规则
const loginRules = reactive<FormRules>({
  mobile: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { validator: validatePhoneNumber, trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 6, message: '验证码长度为6位', trigger: 'blur' }
  ]
})

// 表单引用
const loginFormRef = ref<FormInstance>()

// 加载状态
const loading = ref(false)

// 手机号验证状态
const isPhoneValid = ref(false)

// 验证码倒计时
const countdown = ref(0)
const isCounting = computed(() => countdown.value > 0)
const codeBtnText = computed(() => {
  return isCounting.value ? `${countdown.value}秒后重新获取` : '获取验证码'
})

// 倒计时定时器
let timer: number | null = null

// 验证手机号格式
function validatePhoneNumber(rule: any, value: string, callback: any) {
  if (!value) {
    callback(new Error('请输入手机号'))
    return
  }

  const phoneReg = /^1[3-9]\d{9}$/
  if (!phoneReg.test(value)) {
    callback(new Error('请输入正确的手机号'))
    isPhoneValid.value = false
  } else {
    callback()
    isPhoneValid.value = true
  }
}

// 单独的手机号验证（用于获取验证码按钮）
function validatePhone() {
  loginFormRef.value?.validateField('mobile', valid => {
    isPhoneValid.value = valid
  })
}
// 获取验证码
async function getVerificationCode() {
  if (!isPhoneValid.value) {
    ElMessage.warning('请输入正确的手机号')
    return
  }

  try {
    // 调用发送验证码接口
    await sendSmsCode({ mobile: loginForm.mobile })
    ElMessage.success('验证码发送成功')

    // 开始倒计时
    countdown.value = 60
    timer = window.setInterval(() => {
      countdown.value--
      if (countdown.value <= 0 && timer) {
        clearInterval(timer)
        timer = null
      }
    }, 1000)
  } catch (error) {}
}
const fingerprintData = ref(null)
const getFingerprint = async () => {
  try {
    fingerprintData.value = await fingerprintService.getFingerprint()
    console.log('获取到的指纹信息:', fingerprintData.value)
    loginForm.deviceId = fingerprintData.value.visitorId
    // 可以在这里发送到服务器
    // await sendToServer(fingerprintData.value)
  } catch (err) {
    console.error('指纹获取错误:', err)
  } finally {
  }
}
onMounted(() => {
  getFingerprint()
})
// 处理登录
async function handleLogin() {
  try {
    const valid = await loginFormRef.value?.validate()
    if (!valid) return

    loading.value = true

    // 调用登录接口
    const data = await loginByPhone(loginForm)
    const { token, userId } = data.info
    userStore.setToken(token)
    userStore.setCode(userId)
    userStore.setUserInfo(data.info)
    ElMessage.success('登录成功')

    // 跳转到首页
    router.push('/')
  } catch (error) {
    console.error('登录失败:', error)
    ElMessage.error('登录失败，请检查手机号和验证码')
  } finally {
    loading.value = false
  }
}

// 组件卸载时清除定时器
onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
})
</script>

<style scoped lang="scss">
.login-container {
  display: flex;
  height: 100vh;
  width: 100vw;
  background-color: #000;

  .login-left {
    flex: 1;
    position: relative;
    overflow: hidden;

    .video-modal {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 1;
    }

    .bg-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      filter: brightness(1.2);
    }
  }

  .login-right {
    flex: 1;
    background-color: #000;
    color: white;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    .inner {
      width: 450px;
    }

    .login-header {
      margin-bottom: 40px;
      text-align: center;

      .title {
        font-size: 36px;
        color: #00ff9d;
        letter-spacing: 2px;
      }
    }

    .login-form {
      width: 100%;
      max-width: 360px;

      .login-tabs {
        display: flex;
        gap: 15px;
        margin-bottom: 30px;
        justify-content: center;

        .tab-item {
          padding: 8px 16px;
          border-radius: 20px;
          cursor: pointer;
          font-size: 14px;
          transition: all 0.3s ease;
          border: 1px solid transparent;

          &.active {
            background-color: #00ff9d;
            color: #000;
            border-color: #00ff9d;
          }
        }
      }

      .form-content {
        .input-group {
          margin-bottom: 20px;
          position: relative;

          .input-field {
            width: 100%;
            padding: 12px 16px;
            border: 1px solid #00ff9d;
            border-radius: 25px;
            background-color: rgba(0, 0, 0, 0.3);
            color: white;
            font-size: 14px;
            outline: none;
            transition: all 0.3s ease;

            &:focus {
              border-color: #00ff9d;
              box-shadow: 0 0 0 2px rgba(0, 255, 157, 0.3);
            }
          }

          .country-code {
            position: absolute;
            left: 16px;
            top: 50%;
            transform: translateY(-50%);
            font-size: 14px;
            color: #fff;
            background-color: rgba(0, 0, 0, 0.5);
            padding: 0 8px;
            border-radius: 12px;
          }
        }

        .agreement-text {
          font-size: 12px;
          color: #ccc;
          text-align: center;
          margin-bottom: 20px;
          line-height: 1.5;

          .link {
            color: #00ff9d;
            text-decoration: underline;
            cursor: pointer;
          }
        }

        .submit-btn {
          width: 100%;
          padding: 14px;
          background-color: #00ff9d;
          color: #000;
          border: none;
          border-radius: 25px;
          font-size: 16px;
          font-weight: bold;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(0, 255, 157, 0.3);

          &:hover {
            background-color: #00e68c;
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0, 255, 157, 0.4);
          }
        }

        .qr-code-container {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 200px;
          margin-top: 40px;

          .qr-code-placeholder {
            text-align: center;
            color: #ccc;

            .icon-qrcode {
              font-size: 48px;
              margin-bottom: 10px;
            }
          }
        }
      }
    }
  }

  @media (max-width: 768px) {
    flex-direction: column;

    .login-left {
      height: 300px;
    }

    .login-right {
      padding: 20px;
      margin-top: 20px;

      .title {
        font-size: 24px;
      }
    }
  }
}

.login-header {
  margin-bottom: 30px;
  text-align: center;
}

.login-header h1 {
  font-size: 2.5rem;
  margin: 0;
}

.login-tabs {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
}

.tab-button {
  padding: 10px 20px;
  border: none;
  background: transparent;
  color: #999;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.tab-button.active {
  color: #00ff9d;
  border-bottom: 2px solid #00ff9d;
}

.input-group {
  display: flex;
  margin-bottom: 20px;
  width: 100%;
  border: 1px solid #00ff9d;
  border-radius: 25px;
  height: 54px;
}

.country-code {
  padding: 10px 15px;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 4px 0 0 4px;
  font-size: 14px;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
}

.input-group input {
  flex: 1;
  padding: 12px 15px;
  border: none;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 0 4px 4px 0;
  color: white;
  font-size: 14px;
  outline: none;
}

.input-group input:focus {
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.3);
}

.get-code-btn {
  padding: 10px 15px;
  background-color: rgba(255, 255, 255, 0.1);
  border: none;
  color: white;
  font-size: 14px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.get-code-btn:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

.agreement {
  text-align: center;
  margin-bottom: 20px;
  font-size: 12px;
  color: #999;
}

.agreement .link {
  color: #00ff9d;
  text-decoration: underline;
  cursor: pointer;
}

.login-btn {
  margin-top: 20px;
  padding: 12px 40px;
  background-color: rgba(5, 251, 158, 1);
  border: none;
  color: black;
  font-size: 16px;
  cursor: pointer;
  border-radius: 4px;
  width: 100%;
  transition: all 0.3s ease;
}

.login-btn:hover {
  background-color: rgba(5, 251, 158, 0.9);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-container {
    flex-direction: column;
  }

  .login-background {
    height: 300px;
  }

  .login-form {
    padding: 20px;
    margin-top: 20px;
  }

  .login-header h1 {
    font-size: 2rem;
  }

  .input-group {
    width: 100%;
  }
}
</style>
