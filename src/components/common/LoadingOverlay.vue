<template>
  <div class="loading-overlay" v-if="visible">
    <div class="loading-content">
      <el-icon class="is-loading">
        <Loading />
      </el-icon>
      <span>{{ text }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  text: {
    type: String,
    default: '加载中...'
  }
})
</script>

<style scoped lang="scss">
.loading-overlay {
  position: absolute;
  top: 40px;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  .loading-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    color: white;
    font-size: 16px;
    .el-icon {
      font-size: 40px;
      margin-bottom: 10px;
    }
  }
}
</style>
