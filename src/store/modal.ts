import { defineStore } from 'pinia'

export const useModalStore = defineStore('modal', {
  state: () => ({
    // 星币不足弹窗状态
    isStarCoinModalVisible: false,

    // 其他可能的弹窗状态
    isLoading: false,
    errorMessage: '',
    successMessage: ''
  }),

  actions: {
    // 显示星币不足弹窗
    showStarCoinModal() {
      this.isStarCoinModalVisible = true
    },

    // 隐藏星币不足弹窗
    hideStarCoinModal() {
      this.isStarCoinModalVisible = false
    },

    // 显示加载状态
    showLoading() {
      this.isLoading = true
    },

    // 隐藏加载状态
    hideLoading() {
      this.isLoading = false
    },

    // 显示错误消息
    showError(message) {
      this.errorMessage = message
    },

    // 清除错误消息
    clearError() {
      this.errorMessage = ''
    }
  }
})
