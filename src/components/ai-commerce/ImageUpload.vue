<template>
  <div class="image-upload">
    <div v-if="imageSrc" class="image-preview">
      <img :src="imageSrc" />
      <div class="button-overlay">
        <el-upload
          action="#"
          :auto-upload="false"
          :show-file-list="false"
          :on-change="handleFileUpload"
          accept="image/*"
        >
          <SvgIcon name="aiecommerce-upload" />
        </el-upload>
        <SvgIcon name="aiecommerce-delete" @click="handleDelete" />
      </div>
    </div>
    <div v-else-if="loading">
      <div class="loading-placeholder">
        <div class="loading-spinner"></div>
        <div class="loading-text">生成中...</div>
      </div>
    </div>
    <template v-else>
      <el-upload
        action="#"
        :auto-upload="false"
        :show-file-list="false"
        :on-change="handleFileUpload"
        accept="image/*"
      >
        <div>
          <div class="upload-box">
            <el-icon><Upload /></el-icon>
            <p>{{ uploadText }}</p>
          </div>
          <p class="history-text" @click.stop="openHistoryModal">{{ historyText }}</p>
        </div>
      </el-upload>
    </template>
  </div>
</template>

<script setup lang="ts">
import { Upload } from '@element-plus/icons-vue'
import type { UploadFile } from 'element-plus'

interface Props {
  imageSrc?: string
  uploadType: 'top' | 'bottom' | 'suit' | 'product' | 'model'
  uploadText?: string
  historyText?: string
  loading?: boolean
}

interface Emits {
  (e: 'file-upload', uploadType: string, file: UploadFile): void
  (e: 'delete', uploadType: string): void
  (e: 'open-history-modal', uploadType: string): void
}

const props = withDefaults(defineProps<Props>(), {
  imageSrc: '',
  uploadText: '上传图片（本地）',
  historyText: '历史创作选择'
})

const emit = defineEmits<Emits>()

const handleFileUpload = (file: UploadFile) => {
  emit('file-upload', props.uploadType, file)
}

const handleDelete = () => {
  emit('delete', props.uploadType)
}

const openHistoryModal = () => {
  emit('open-history-modal', props.uploadType)
}
</script>

<style lang="scss" scoped>
.upload-box {
  font-size: 16px;
  margin-bottom: 8px;
  color: #fff;
}
.history-text {
  font-size: 14px;
  color: #ccc;
  text-decoration: underline;
}
.image-upload {
  position: relative;
  i {
    font-size: 20px;
    color: #fff;
    font-weight: bold;
    margin-bottom: 1px;
  }
}

.image-preview {
  position: relative;
  display: inline-block;
  img {
    width: 160px;
    height: 160px;
    display: block;
    object-fit: cover;
  }
}

.loading-placeholder {
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 160px;
  height: 160px;
  margin-bottom: 5px;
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

.button-overlay {
  position: absolute;
  bottom: -6px;
  right: 0;
  display: flex;
  gap: 8px;
  padding: 4px;
  border-radius: 4px;
  svg {
    height: 30px;
    width: 30px;
    &:hover {
      opacity: 0.8;
    }
  }
}
</style>
