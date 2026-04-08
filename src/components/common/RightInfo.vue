<template>
  <div class="right-info">
    <!-- <el-button class="btn" @click="goToNotice"
      ><el-icon><Bell /></el-icon>通知</el-button
    > -->
    <el-button class="btn" @click="goToAssetManage">资产</el-button>
    <div class="star-box">
      <div>
        <SvgIcon name="common-circle_star" size="24" @click="openStarModal = true" />
        <div class="count" @click="openStarModal = true">
          {{ userStore?.currentUser?.coin }}
        </div>
      </div>
      <p class="text-flash" @click="activeMembership">开通会员</p>
    </div>
  </div>
  <StarDetailModal :visible="openStarModal" @confirm="openStarModal = false" />
  <SubscriptionModal v-if="isModalVisible" @close="isModalVisible = false" />
  <AssetManagementModal v-if="showModal" :visible="showModal" @close="showModal = false" />
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import SvgIcon from '../SvgIcon.vue'
import StarDetailModal from './StarDetailModal.vue'
import AssetManagementModal from './AssetManagementModal.vue'
import SubscriptionModal from '@/components/member/SubscriptionModal.vue'
import { useUserStore } from '@/store/user'
import { getUserInfo } from '@/api/user'

const userStore = useUserStore()
const isModalVisible = ref(false)
const openStarModal = ref(false)
const showModal = ref(false)
const router = useRouter()
const goToNotice = () => {
  alert('功能开发中')
  router.push({ name: '' })
}
const goToAssetManage = () => {
  showModal.value = true
}
const activeMembership = () => {
  isModalVisible.value = true
}
let userInfoTimer = null
const startUserInfoPolling = () => {
  if (userInfoTimer) {
    clearInterval(userInfoTimer)
  }
  if (userStore.userInfo?.userId) {
    getUserInfoMethod()
    userInfoTimer = setInterval(getUserInfoMethod, 2000)
  }
}
const stopUserInfoPolling = () => {
  if (userInfoTimer) {
    clearInterval(userInfoTimer)
    userInfoTimer = null
  }
}
const getUserInfoMethod = async () => {
  const data = await getUserInfo()
  userStore.setUserInfo({ ...userStore.userInfo, ...data.info })
}
onMounted(() => {
  startUserInfoPolling()
})
onUnmounted(() => {
  stopUserInfoPolling()
})
</script>

<style scoped lang="scss">
:deep(.el-button + .el-button) {
  margin-left: 0;
}
.right-info {
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 10px;
  justify-content: right;
  margin-bottom: 12px;
  .btn {
    width: 40px;
    background: var(--color-button-background-transparent);
    color: var(--color-text-primary);
    min-height: 30px;
    .el-icon {
      margin-right: 10px;
    }
    &:hover {
      color: var(--color-text-title);
    }
  }
  .star-box {
    cursor: pointer;
    display: flex;
    align-items: center;
    flex-direction: column;
    font-size: 16px;
    margin-bottom: 20px;
    padding: 6px;
    border-radius: 6px;
    border: 1px solid var(--color-button-background-transparent);
    > div {
      &:first-child {
        display: flex;
        align-items: end;
      }
    }
    .count {
      padding-left: 4px;
      padding-right: 15px;
      color: #05fb9e;
    }
    .text-flash {
      background: linear-gradient(90deg, #43e97b 0%, #38f9d7 100%);
      background-clip: text;
      color: var(--color-text-transparent);
      transition: all 0.3s ease; /* 平滑过渡 */
    }

    .text-flash:hover {
      animation: flash 1.5s infinite alternate; /* 无限循环闪烁 */
    }

    @keyframes flash {
      0% {
        opacity: 1;
        text-shadow:
          0 0 10px rgba(67, 233, 123, 0.8),
          0 0 20px rgba(56, 249, 215, 0.8);
      }
      100% {
        opacity: 0.7;
        text-shadow:
          0 0 20px rgba(67, 233, 123, 1),
          0 0 30px rgba(56, 249, 215, 1);
      }
    }
    // p {
    //   padding-left: 15px;
    //   background: linear-gradient(90deg, #43e97b 0%, #38f9d7 100%);
    //   background-clip: text;
    //   color: var(--color-text-transparent);
    //   font-weight: bold;
    // }
  }
}
</style>
