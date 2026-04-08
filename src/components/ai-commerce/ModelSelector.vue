<template>
  <div class="model-select">
    <span class="label">模特选择</span>
    <!-- 模特列表 -->
    <div class="model-list">
      <!-- 左侧操作区 -->
      <div class="upload-btn" v-if="!hideUpload">
        <ImageUpload
          :image-src="selectedModel?.id ? undefined : selected[0]"
          upload-type="model"
          upload-text="上传本地"
          @file-upload="handleFileUpload"
          @delete="handleDeleleImg"
          @open-history-modal="openHistoryModal()"
        />
      </div>
      <div
        v-for="(model, index) in models"
        :key="index"
        class="model-item"
        @click="selectModel(model)"
      >
        <img
          :src="model.img"
          alt="模特"
          :class="isSelected(model) || model.id === selectId ? 'active' : ''"
        />
      </div>
    </div>
  </div>
  <HistoryModal
    @style-selected="handleStyleSelected"
    @closeDialog="handleCloseDialog"
    :isStyleModalOpen="isHistoryVisible"
  />
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { uploadClothesFile } from '@/api/ecommerce'
import HistoryModal from '@/components/ai-commerce/HistoryModal.vue'
import ImageUpload from './ImageUpload.vue'
const isHistoryVisible = ref(false)
const openHistoryModal = () => {
  isHistoryVisible.value = true
}
const handleStyleSelected = (id: number, name: string, image: string) => {
  selectedModel.value = {
    id: '',
    img: ''
  }
  emit('upload', image)
}
const handleCloseDialog = () => {
  isHistoryVisible.value = false
}
const handleDeleleImg = (type: string) => {
  selectedModel.value = {
    id: '',
    img: ''
  }
  emit('upload', '', '')
}
// 定义类型
interface Model {
  id: string
  img: string
}

interface HistoryItem {
  id: number
  name: string
}

// 定义 props
interface Props {
  models: Model[]
  hideUpload: boolean
  selectId: string
  selected: Array
}

const props = withDefaults(defineProps<Props>(), {
  models: () => [],
  hideUpload: false,
  selectId: '',
  selected: []
})
const selectedModel = ref<Model | null>(null)
const emit = defineEmits(['upload', 'select'])

// 方法
const selectModel = (model: Model) => {
  selectedModel.value = model
  emit('select', model)
}

// 检查是否选中该模特
const isSelected = (model: Model) => {
  return selectedModel.value && selectedModel.value.img === model.img
}

const modelUrl = ref('')
const handleFileUpload = async (type: string, uploadFile) => {
  const file = uploadFile.raw
  if (!file) return
  const formData = new FormData()
  formData.append('file', file)
  try {
    const { info } = await uploadClothesFile(formData)
    modelUrl.value = info.url
    selectedModel.value = {
      id: '',
      img: ''
    }
    emit('upload', info.url)
    // fileInput.value.value = ''
  } catch (error) {
    console.error('file upload failed:', error)
  }
}
</script>

<style scoped lang="scss">
.model-select {
  margin-bottom: 20px;
}

.upload-btn {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 90px;
  height: 120px;
  padding: 10px;
  background: #2d2d2d;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  transition: background 0.2s;
  font-size: 12px;
}

.model-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
  max-height: 250px;
  overflow: auto;
}

.model-item {
  width: 90px;
  text-align: center;
  cursor: pointer;
  img {
    width: 90px;
    height: 120px;
    object-fit: cover;
    border-radius: 8px;
    border: 1px solid transparent;
    &:hover,
    &.active {
      border: 1px solid var(--color-button-background-linear-green1);
    }
  }
  p {
    font-size: 12px;
    margin-top: 5px;
  }
}
:deep(.image-upload) {
  img {
    width: 90px;
    height: 120px;
    object-fit: cover;
    border-radius: 8px;
    border: 1px solid transparent;
  }
}
</style>
