<template>
  <div class="personal-settings">
    <h2 class="title">
      <el-icon @click="goBack" class="back-btn"><ArrowLeftBold /></el-icon><span>个人设置</span>
    </h2>
    <div class="setting-item">
      <label class="item-label">头像</label>
      <div class="avatar-container">
        <el-avatar :size="60" :src="userInfo?.avatar" />
        <div class="edit-overlay" @click="triggerUpload">
          <el-icon class="edit-icon"><Edit /></el-icon>
        </div>
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          style="display: none"
          @change="handleFileUpload"
        />
      </div>
    </div>
    <div class="setting-item">
      <label class="item-label">ID</label>
      <span>{{ userInfo?.userId }}</span>
    </div>
    <div class="setting-item">
      <label class="item-label">昵称</label>
      <div class="editable-field" v-if="isEditingNickname">
        <el-input
          ref="nicknameInput"
          v-model="editNickname"
          maxlength="20"
          show-word-limit
          @blur="updateNickname"
          @keyup.enter="updateNickname"
        />
      </div>
      <div class="editable-field" v-else>
        <span>{{ userInfo?.nickName }}</span>
        <el-icon class="edit-icon" @click="editNicknameField"><Edit /></el-icon>
      </div>
    </div>
    <div class="setting-item">
      <label class="item-label">个人简介</label>
      <div class="editable-field" v-if="isEditingSignature">
        <el-input
          ref="signatureInput"
          v-model="editSignature"
          type="textarea"
          :rows="4"
          maxlength="200"
          show-word-limit
          @blur="updateSignature"
          @keyup.enter="updateSignature"
        />
      </div>
      <div class="editable-field" v-else>
        <span>{{ userInfo?.signature }}</span>
        <el-icon class="edit-icon" @click="editSignatureField"><Edit /></el-icon>
      </div>
    </div>
    <div class="setting-item platform-policy">
      <label class="item-label">平台政策与协议</label>
      <span>
        用户登录时，默认已阅读
        <a href="#" class="policy-link">《用户协议》</a>
        及
        <a href="#" class="policy-link">《隐私政策》</a>
        内容。
      </span>
    </div>
    <el-button type="primary" class="btn logout-btn" @click="handleLogout">退出登录</el-button>
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '@/store/user'
import { ref, computed, nextTick } from 'vue'
import type { UserInfo } from '@/types/auth'
import { updateUserInfo, logout } from '@/api/user'
import { ArrowLeftBold, Edit } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
const userStore = useUserStore()
const userInfo: UserInfo = computed(() => userStore.userInfo)
const fileInput = ref(null)

// Nickname editing
const isEditingNickname = ref(false)
const editNickname = ref('')
const nicknameInput = ref(null)

// Signature editing
const isEditingSignature = ref(false)
const editSignature = ref('')
const signatureInput = ref(null)

const goBack = () => {
  router.push({ name: 'Index' })
}
const triggerUpload = () => {
  fileInput.value.click()
}

const handleFileUpload = async event => {
  const file = event.target.files[0]
  if (!file) return
  const formData = new FormData()
  formData.append('avatar', file)
  try {
    const data = await updateUserInfo(formData)
    userStore.updateUserInfo({ ...userInfo.value, avatar: data.info.avatar })
    fileInput.value.value = ''
  } catch (error) {
    console.error('Avatar upload failed:', error)
  }
}

// Nickname editing functions
const editNicknameField = () => {
  isEditingNickname.value = true
  editNickname.value = userInfo.value.nickName || ''
  nextTick(() => {
    nicknameInput.value.focus()
    // Move cursor to the end of text
    const input = nicknameInput.value.$el.querySelector('input')
    input.selectionStart = input.selectionEnd = editNickname.value.length
  })
}

const updateNickname = async () => {
  if (editNickname.value !== userInfo.value.nickName) {
    try {
      const data = await updateUserInfo({ nickName: editNickname.value })
      userStore.updateUserInfo({ ...userInfo.value, nickName: data.info.nickName })
    } catch (error) {
      console.error('Nickname update failed:', error)
    }
  }
  isEditingNickname.value = false
}

// Signature editing functions
const editSignatureField = () => {
  isEditingSignature.value = true
  editSignature.value = userInfo.value.signature || ''
  nextTick(() => {
    signatureInput.value.focus()
    // Move cursor to the end of text
    const textarea = signatureInput.value.$el.querySelector('textarea')
    textarea.selectionStart = textarea.selectionEnd = editSignature.value.length
  })
}

const updateSignature = async () => {
  if (editSignature.value !== userInfo.value.signature) {
    try {
      const data = await updateUserInfo({ signature: editSignature.value })
      userStore.updateUserInfo({ ...userInfo.value, signature: data.info.signature })
    } catch (error) {
      console.error('Signature update failed:', error)
    }
  }
  isEditingSignature.value = false
}
const router = useRouter()
const handleLogout = async () => {
  try {
    const data = await logout()
    userStore.clearAuth()
    router.push({ name: 'Index' })
  } catch (e) {
    console.error('Logout failed:', e)
  }
}
</script>

<style scoped lang="scss">
.avatar-container {
  position: relative;
  display: inline-block;
  line-height: 0;
}

.edit-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  opacity: 1;
  transition: opacity 0.3s ease;
  cursor: pointer;
}

.edit-icon {
  color: white;
  font-size: 20px;
  cursor: pointer;
  &:hover {
    color: var(--color-text-title);
  }
}

.editable-field {
  display: flex;
  align-items: center;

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

.personal-settings {
  padding: 60px;
  border-radius: 8px;
  color: #fff;
  h2 {
    font-size: 20px;
    margin-bottom: 20px;
    font-weight: bold;
    display: flex;
    align-items: center;
    .back-btn {
      cursor: pointer;
    }
    span {
      margin-left: 10px;
    }
  }
  .setting-item {
    display: flex;
    align-items: center;
    margin-bottom: 20px;
    .item-label {
      width: 140px;
      text-align: left;
      margin-right: 12px;
      font-size: 20px;
      font-weight: bold;
    }
    span {
      font-size: 18px;
    }
  }
  .platform-policy {
    flex-direction: column;
    align-items: flex-start;
    .item-label {
      margin-bottom: 8px;
    }
    .policy-link {
      color: var(--color-text-title);
      text-decoration: none;
      cursor: pointer;
    }
  }
}
.logout-btn {
  width: 200px;
  margin-top: 20px;
  color: #fff;
  border-radius: 60px;
}
</style>
