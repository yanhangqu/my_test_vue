<template>
  <div class="voice-setting-modal" v-if="isVisible">
    <div class="modal-content">
      <div class="modal-header">
        <h3>
          三视图
          <button class="btn-primary" @click.stop="generate">生成</button>
        </h3>
        <button class="close-btn" @click="closeModal">×</button>
      </div>

      <div class="modal-body">
        <div v-if="record.status === null">
          <el-empty description="暂无三视图" :image-size="40"></el-empty>
        </div>
        <div v-else-if="record.status === 1" class="loading-placeholder">
          <div class="loading-spinner"></div>
          <div class="loading-text">生成中...</div>
        </div>
        <div v-else-if="record.status === 3" class="loading-placeholder">
          <div class="loading-text">{{ record.errorMsg }}</div>
        </div>
        <img :src="record.url" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { getThreeView, createThreeView } from '@/api/movie'
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  voiceRoleId: {
    type: Number,
    default: 0
  },
  imageId: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['update:visible'])

const isVisible = ref(props.visible)

const closeModal = () => {
  isVisible.value = false
  emit('update:visible', false)
}

const generate = () => {
  // 生成三视图
  createThreeView({ id: props.voiceRoleId, imageId: props.imageId }).then(res => {
    if (res.info.sourceId) {
      // 轮询获取三视图接口
      getThreeView({ imageId: props.imageId }).then(res => {
        record.value = res.info
      })
      const interval = setInterval(() => {
        getThreeView({ imageId: props.imageId }).then(res => {
          record.value = res.info
          if (res.info.status === 2) {
            // 三视图生成成功
            clearInterval(interval)
          } else if (res.info.status === 3) {
            // 三视图生成失败
          }
        })
      }, 3000)
    }
  })
}
const record = ref({
  status: 0,
  url: '',
  errorMsg: ''
})
watch(
  () => props.visible,
  newVal => {
    record.value = {
      status: 0,
      url: '',
      errorMsg: ''
    }
    isVisible.value = newVal
    if (newVal) {
      // 根据角色图片id获取角色三视图
      getThreeView({ imageId: props.imageId }).then(res => {
        record.value = res.info
      })
    }
  }
)
</script>

<style scoped lang="scss">
.voice-setting-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;

  .modal-content {
    background: #12141a;
    border-radius: 5px;
    width: 80%;
    max-width: 650px;
    color: white;

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 16px;
      border-bottom: 1px solid #2d3037;

      .btn-primary {
        margin-left: 16px;
      }

      .close-btn {
        background: none;
        border: none;
        font-size: 24px;
        cursor: pointer;
        color: white;
        transition: all 0.2s;
      }
    }

    .modal-body {
      height: 380px;
      text-align: center;
      display: flex;
      align-items: center;
      justify-content: center;
      img {
        object-fit: contain;
        height: 100%;
        padding: 12px;
      }
    }
  }
}
.btn-primary {
  padding: 6px 20px;
  background: var(--color-button-background-transparent);
  color: var(--color-button-background-linear-green1);
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

@keyframes playing {
  0% {
    transform: scaleY(0.4);
  }
  100% {
    transform: scaleY(1);
  }
}
.loading-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.3);
}
.loading-spinner {
  width: 30px;
  height: 30px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top: 3px solid #409eff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

.loading-text {
  color: #fff;
  font-size: 14px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
