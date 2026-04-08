<template>
  <div class="image-upload">
    <el-upload
      action="#"
      :auto-upload="false"
      :show-file-list="false"
      :limit="4"
      multiple
      :on-exceed="handleExceed"
      :on-change="handleFileUpload"
      accept="image/*"
    >
      <div class="inner-box">
        <div class="upload-box">
          <el-icon><Upload /></el-icon>
          <p>{{ uploadText }}</p>
        </div>
        <p class="history-text" @click.stop="openHistoryModal">{{ historyText }}</p>
      </div>
    </el-upload>
    <div v-if="images.length" class="image-preview" v-for="imageSrc in images">
      <img :src="imageSrc" />
      <div class="button-overlay">
        <SvgIcon name="aiecommerce-delete" @click="handleDelete(imageSrc)" />
      </div>
    </div>
    <div v-else-if="loading">
      <div class="loading-placeholder">
        <div class="loading-spinner"></div>
        <div class="loading-text">生成中...</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Upload } from '@element-plus/icons-vue'
import type { UploadFile } from 'element-plus'
import { ElMessage } from 'element-plus'
interface Props {
  images: Array<string>
  uploadType: 'top' | 'bottom' | 'suit' | 'product'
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
  images: [],
  uploadText: '上传图片（本地）',
  historyText: '历史创作选择'
})

const emit = defineEmits<Emits>()

const handleExceed = () => {
  ElMessage.warning('最多只能上传4张图片')
}
const handleFileUpload = (file: UploadFile) => {
  emit('file-upload', props.uploadType, file)
}

const handleDelete = url => {
  emit('delete', props.uploadType, url)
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
  text-align: center;
}
.history-text {
  font-size: 14px;
  color: #ccc;
  text-decoration: underline;
}
.image-upload {
  position: relative;
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  div {
    border-radius: 8px;
  }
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
    cursor: pointer;
    border-radius: 8px;
    width: 160px;
    height: 160px;
    display: block;
    object-fit: cover;
  }
}

.inner-box {
  height: 160px;
  width: 160px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: #2d2d2d;
  padding: 10px;
  border-radius: 8px;
  cursor: pointer;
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
      cursor: pointer;
      opacity: 0.8;
    }
  }
}
</style>
