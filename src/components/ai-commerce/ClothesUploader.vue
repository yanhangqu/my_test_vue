<template>
  <div class="close-title">
    <label v-if="typeId !== '10'">{{ title }}</label>
    <div class="cloth-type" v-if="typeId === '1'">
      <el-button :class="['btn', !isJumpsuit ? 'is-active' : '']" @click="chooseClothe(false)"
        >上下装</el-button
      >
      <el-button :class="['btn', isJumpsuit ? 'is-active' : '']" @click="chooseClothe(true)"
        >连体装</el-button
      >
    </div>
  </div>
  <div class="upload-area">
    <template v-if="typeId === '1'">
      <div class="upload-btn" v-if="!isJumpsuit">
        <ImageUpload
          :image-src="selected[0]"
          upload-type="top"
          upload-text="上传上装（本地）"
          @file-upload="handleFileUpload"
          @delete="handleDeleleImg"
          @open-history-modal="openHistoryModal('top')"
        />
      </div>
      <div class="upload-btn" v-if="!isJumpsuit">
        <ImageUpload
          :image-src="selected[1]"
          upload-type="bottom"
          upload-text="上传下装（本地）"
          @file-upload="handleFileUpload"
          @delete="handleDeleleImg"
          @open-history-modal="openHistoryModal('bottom')"
        />
      </div>
      <div class="upload-btn" v-if="isJumpsuit">
        <ImageUpload
          :image-src="selected[0]"
          upload-type="suit"
          upload-text="上传连体装（本地）"
          @file-upload="handleFileUpload"
          @delete="handleDeleleImg"
          @open-history-modal="openHistoryModal('suit')"
        />
      </div>
    </template>
    <div class="upload-btn" v-if="typeId === '2' || typeId === '3' || typeId === '4'">
      <ImageUpload
        :image-src="selected[0]"
        :loading="isMatting"
        upload-type="product"
        upload-text="上传替换商品图（本地）"
        @file-upload="handleFileUpload"
        @delete="handleDeleleImg"
        @open-history-modal="openHistoryModal('product')"
      />
      <div class="star-box" v-if="typeId === '3'">
        自动抠图消耗&nbsp;<SvgIcon name="aimovie-star" />&nbsp;{{ coin }}&nbsp;
      </div>
    </div>
    <div class="upload-btn" v-if="typeId === '10'">
      <ImageUpload
        :image-src="selected[0]"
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
    :isVideo="typeId === '10'"
    :typeId="typeId"
  />
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { uploadClothesFile } from '@/api/ecommerce'
import { getCoin } from '@/api/movie'
import { ElMessage } from 'element-plus'
import HistoryModal from '@/components/ai-commerce/HistoryModal.vue'
import ImageUpload from './ImageUpload.vue'

const coin = ref(0)
onMounted(async () => {
  const { info } = await getCoin({ type: 19 })
  coin.value = info
})
const emit = defineEmits(['upload', 'select'])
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
  },
  isSuit: {
    type: Boolean,
    default: false
  }
})
const isHistoryVisible = ref(false)
const historyType = ref('')
const openHistoryModal = (type: string) => {
  historyType.value = type
  isHistoryVisible.value = true
}
const handleStyleSelected = (id: number, name: string, image: string) => {
  emit('upload', historyType.value, image)
}
const handleCloseDialog = () => {
  isHistoryVisible.value = false
}
const isMatting = ref(false)
const handleFileUpload = async (type: string, uploadFile) => {
  const file = uploadFile.raw
  if (!file) return
  const formData = new FormData()
  formData.append('file', file)
  if (props.typeId !== '10') {
    formData.append('type', props.typeId)
  }
  if (props.typeId === '3') {
    formData.append('category', 2)
    isMatting.value = true
  }
  if (props.typeId === '10') {
    formData.append('type', '5')
  }
  try {
    const { info, msg, code } = await uploadClothesFile(formData)
    isMatting.value = false
    if (code === '0') {
      emit('upload', type, info.url)
    } else {
      // 后端返回错误提示，抛出提示并截断流程
      ElMessage.error(msg || '上传失败')
    }
  } catch (error) {
    isMatting.value = false
    console.error('file upload failed:', error)
    ElMessage.error('上传失败')
  }
}
const handleDeleleImg = (type: string) => {
  emit('upload', type, '')
}
let isJumpsuit = computed(() => {
  return props.isSuit
})
const chooseClothe = (isSuit: boolean) => {
  isJumpsuit = isSuit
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
  padding-left: 66px;
}

.upload-btn {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 160px;
  width: 160px;
  padding: 10px;
  background: #2d2d2d;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  transition: background 0.2s;
  position: relative;
  .star-box {
    position: absolute;
    right: 8px;
    top: 8px;
    svg {
      margin-top: -4px;
    }
  }
}
</style>
