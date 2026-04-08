<template>
  <div class="progress-container">
    <div class="progress-bar" :style="{ width: progress + '%' }"></div>
  </div>
</template>

<script>
export default {
  props: {
    progress: Number
  }
}
</script>

<style scoped>
.progress-container {
  margin-top: 20px;
  background: var(--color-button-background-transparent);
  border-radius: 10px;
  overflow: hidden;
  height: 20px;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #ff8a00, #e52e71);
  width: 0%;
  transition: width 0.3s ease;
}
</style>
