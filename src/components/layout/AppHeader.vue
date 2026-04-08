<template>
  <el-header class="app-header">
    <div class="header-left">
      <el-icon class="collapse-icon" @click="toggleSidebar">
        <component :is="isCollapse ? 'Expand' : 'Fold'" />
      </el-icon>
      <span class="title">后台管理中心</span>
    </div>
    <div class="header-right">
      <el-dropdown popper-class="custom-dropdown">
        <span class="user-info">
          <el-avatar :size="30" :src="avatar" />
          <span class="username">{{ userInfo?.user_login || 'admin111' }}</span>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item>个人中心</el-dropdown-item>
            <el-dropdown-item>设置</el-dropdown-item>
            <el-dropdown-item divided @click="logout()">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </el-header>
</template>

<script setup>
import { computed } from 'vue'
import { useAppStore } from '@/store/app'
import { useUserStore } from '@/store/user'
import { useRouter } from 'vue-router'
import avatar from '@/assets/images/avatar.png'

const appStore = useAppStore()
const userInfo = useUserStore().currentUser
const isCollapse = computed(() => appStore.sidebar.collapse)

const toggleSidebar = () => {
  appStore.toggleSidebar()
}

const router = useRouter()
const logout = () => {
  // TODO 清除用户信息，跳转登录页面
  router.push({ name: 'Login' })
}
</script>

<style scoped>
.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #2b2f3a;
  color: var(--color-text-primary);
  padding: 0 20px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
}

.header-left {
  display: flex;
  align-items: center;
}

.collapse-icon {
  margin-right: 16px;
  font-size: 20px;
  cursor: pointer;
}

.title {
  font-size: 18px;
  font-weight: bold;
}

.header-right {
  display: flex;
  align-items: center;
  width: 120px;
}
.custom-dropdown .el-dropdown-menu {
  width: 120px; /* 自定义宽度 */
  min-width: auto !important; /* 覆盖默认最小宽度 */
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: var(--color-text-primary);
  outline: none;
}

.username {
  margin-left: 8px;
}
</style>
