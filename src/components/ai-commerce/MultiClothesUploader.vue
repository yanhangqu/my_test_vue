<template>
  <div class="upload-area">
    <div class="upload-btn" v-if="typeId === '10'">
      <MultiImageUpload
        :images="selected"
        :loading="isMatting"
        upload-type="product"
        upload-text="上传本地"
        @file-upload="handleFileUpload"
        @delete="handleDeleleImg"
        @open-history-modal="openHistoryModal('product')"
      />
    </div>
  </div>
  <HistoryModal
    @style-selected="handleStyleSelected"
    @closeDialog="handleCloseDialog"
    :isStyleModalOpen="isHistoryVisible"
    :isMulti="true"
  />
</template>

<script lang="ts" setup>
import { defineEmits, defineProps, ref } from 'vue'
import { uploadClothesFile } from '@/api/ecommerce'
import HistoryModal from '@/components/ai-commerce/HistoryModal.vue'
import MultiImageUpload from './MultiImageUpload.vue'
import { ElMessage } from 'element-plus'
const emit = defineEmits(['upload', 'select', 'delete'])
const props = defineProps({
  title: {
    type: String,
    default: '服装上传'
  },
  typeId: {
    type: String,
    default: '1'
  },
  selected: {
    type: Array,
    default: []
  }
})
const isHistoryVisible = ref(false)
const historyType = ref('')
const openHistoryModal = (type: string) => {
  if (props.selected.length === 4) {
    ElMessage.warning('最多只能添加4张图片')
    return
  }
  historyType.value = type
  isHistoryVisible.value = true
}
const handleStyleSelected = (id: number, name: string, image: string) => {
  emit('upload', historyType.value, image, id)
}
const handleCloseDialog = () => {
  isHistoryVisible.value = false
}
const isMatting = ref(false)
const handleFileUpload = async (type: string, uploadFile) => {
  if (props.selected.length === 4) {
    ElMessage.warning('最多只能添加4张图片')
    return
  }
  const file = uploadFile.raw
  if (!file) return
  const formData = new FormData()
  formData.append('file', file)
  if (props.typeId === '3') {
    formData.append('type', 7)
    isMatting.value = true
  }
  if (props.typeId === '10') {
    formData.append('type', '6')
  }
  try {
    const { info } = await uploadClothesFile(formData)
    isMatting.value = false
    emit('upload', type, info.url)
  } catch (error) {
    console.error('file upload failed:', error)
  }
}
const handleDeleleImg = (type: string, url: string) => {
  emit('delete', type, url)
}
const isJumpsuit = ref(false)
const chooseClothe = (isSuit: boolean) => {
  isJumpsuit.value = isSuit
  emit('select', isSuit ? 'suit' : 'top')
}
</script>

<style scoped lang="scss">
.close-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  .cloth-type {
    display: flex;
    gap: 12px;
    .btn {
      min-width: 80px;
      min-height: 34px;
      color: #fff;
      background: var(--color-button-background-transparent) !important;
      &.is-active {
        color: var(--color-button-background-linear-green1);
      }
    }
  }
}
.upload-area {
  display: flex;
  gap: 50px;
  margin-top: 12px;
  margin-bottom: 12px;
}
</style>
