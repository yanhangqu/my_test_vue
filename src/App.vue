<template>
  <div class="transition-container">
    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
    <!-- 全局弹窗组件 -->
    <StarCoinInsufficientModal
      v-model:visible="modalStore.isStarCoinModalVisible"
      @close="modalStore.hideStarCoinModal"
    />
  </div>
</template>

<script lang="ts" setup>
import { useModalStore } from '@/store/modal'
import StarCoinInsufficientModal from '@/components/common/StarCoinInsufficientModal.vue'
let modalStore = useModalStore()
</script>
<style>
.transition-container {
  position: relative;
  background-color: #151617;
  min-height: 100vh; /* 确保全屏覆盖 */
}
/* 淡入淡出过渡效果 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
