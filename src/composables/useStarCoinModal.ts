import { ref } from 'vue'

const isVisible = ref(false)

export function useStarCoinModal() {
  const showStarCoinModal = () => {
    isVisible.value = true
  }

  const hideStarCoinModal = () => {
    isVisible.value = false
  }

  return {
    isVisible,
    showStarCoinModal,
    hideStarCoinModal
  }
}
