<template>
  <div
    class="role-card"
    :class="{ 'role-card--active': curRoleId === roleId, 'address-card': isAddress }"
    @click="handleCardClick"
  >
    <div class="role-card__header">
      <div v-if="!isEditing" class="role-name-display" @click.stop="startEditing">
        {{ editableTitle }}
      </div>
      <el-input
        v-else
        v-model="editableTitle"
        size="small"
        @blur="handleTitleChange"
        @keyup.enter="handleTitleChange"
        maxlength="8"
        :placeholder="isAddress ? '请输入地点名称' : '请输入角色名称'"
        class="role-name-input"
        ref="inputRef"
      />
      <el-button
        v-if="!isAddress"
        class="role-action-btn"
        type="primary"
        @click.stop="handleVoiceClick"
      >
        三视图
      </el-button>
      <el-button
        class="role-delete-btn"
        :icon="Delete"
        link
        type="danger"
        @click.stop="handleDeleteClick"
      />
    </div>

    <div class="role-card__images" :class="{ 'address-images': isAddress }">
      <div v-for="(img, index) in displayImages" :key="index" class="role-image-item">
        <!-- 本地预览（上传后立即显示） -->
        <template v-if="localPreviewUrls[index]">
          <img :src="localPreviewUrls[index]" :alt="isAddress ? '地点图片' : '角色图片'" />
          <div class="upload-icon" @click.stop="handleImageUpload(index)">
            <el-icon><UploadFilled /></el-icon>
          </div>
          <div v-if="!isAddress" class="image-label">
            {{ index === 0 ? '全身照' : '三视图' }}
          </div>
        </template>
        <!-- 生成中状态 -->
        <div v-else-if="img?.status === 1" class="loading-placeholder">
          <div class="loading-spinner"></div>
          <div class="loading-text">生成中...</div>
        </div>
        <!-- 已生成，显示图片 -->
        <template v-else-if="img?.url">
          <img :src="img.url" :alt="isAddress ? '地点图片' : '角色图片'" />
          <!-- 上传图标 -->
          <div class="upload-icon" @click.stop="handleImageUpload(index)">
            <el-icon><UploadFilled /></el-icon>
          </div>
          <!-- 角色图片标签 -->
          <div v-if="!isAddress" class="image-label">
            {{ index === 0 ? '全身照' : '三视图' }}
          </div>
          <!-- 地点方向标签 -->
          <div v-if="isAddress && img.directionLabel" class="image-label">
            {{ img.directionLabel }}
          </div>
        </template>
        <!-- 空状态 -->
        <div v-else class="empty-image" @click.stop="handleImageUpload(index)">
          <el-icon><UploadFilled /></el-icon>
          <span>上传{{ isAddress ? '地点' : '角色' }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, nextTick } from 'vue'
import { Delete, UploadFilled } from '@element-plus/icons-vue'
import { updateRole, updateRoleImage } from '@/api/movie'
import { updateAddress, updateAddressViews } from '@/api/address'
import { ElMessage } from 'element-plus'

const props = defineProps<{
  title?: string
  roleId?: string | number
  imageId?: string | number
  curRoleId?: string | number
  isAddress?: boolean
  images?: any[]
}>()

const emit = defineEmits<{
  (e: 'delete', roleId?: string | number): void
  (e: 'voice', roleId?: string | number, imageId?: string | number): void
  (e: 'click', roleId?: string | number): void
  (e: 'titleChange', newTitle: string, roleId?: string | number): void
  (e: 'upload-success', roleId?: string | number): void
}>()

// 可编辑的标题
const editableTitle = ref(props.title || '')
const isEditing = ref(false)
const inputRef = ref(null)

// 本地预览图（上传后立即展示，不依赖服务端返回）
const localPreviewUrls = ref<Record<number, string>>({})

// 监听 props.title 的变化
watch(
  () => props.title,
  newTitle => {
    editableTitle.value = newTitle || ''
  }
)

// 监听 images 变化，清除对应的本地预览（服务端数据回来后以服务端为准）
watch(
  () => props.images,
  newImages => {
    if (!newImages) return
    const newUrls = { ...localPreviewUrls.value }
    let changed = false

    newImages.forEach((img, index) => {
      // 只有当服务端这个位置有真实 url 了，才清除本地预览
      if (newUrls[index] && img?.url && img.status !== 1) {
        delete newUrls[index]
        changed = true
      }
    })

    if (changed) {
      localPreviewUrls.value = newUrls
    }
  },
  { deep: true }
)

// 开始编辑
const startEditing = () => {
  isEditing.value = true
  nextTick(() => {
    inputRef.value?.focus()
  })
}

// 方向标签映射
const directionLabels: Record<number, string> = {
  1: '东视角',
  2: '南视角',
  3: '西视角',
  4: '北视角'
}

// 显示的图片列表
const displayImages = computed(() => {
  const images = props.images || []
  const result = []

  if (!props.isAddress) {
    if (images.length > 0) {
      // 优先找选中的图，找不到才用第一张
      const selectedImage = props.imageId
        ? images.find(img => img.id === props.imageId) || images[0]
        : images[0]

      result.push(selectedImage)

      // 第二张显示三视图
      if (selectedImage?.threeView) {
        result.push({
          url: selectedImage.threeView.url,
          status: selectedImage.threeView.status,
          isThreeView: true
        })
      } else if (selectedImage?.status === 1) {
        result.push({ url: null, status: 1, isThreeView: true })
      } else {
        result.push(null)
      }
    } else {
      // images 为空时，返回两个空占位，让上传区域正常显示
      result.push(null)
      result.push(null)
    }
  } else if (props.isAddress) {
    if (images.length > 0) {
      const selectedImage = props.imageId
        ? images.find(img => img.id === props.imageId) || images[0]
        : images[0]

      if (selectedImage?.addressViews && selectedImage.addressViews.length > 0) {
        const sortedViews = [...selectedImage.addressViews].sort(
          (a, b) => a.addressView - b.addressView
        )
        for (let i = 1; i <= 4; i++) {
          const view = sortedViews.find(v => v.addressView === i)
          if (view) {
            result.push({
              id: view.id,
              url: view.url,
              status: view.status || 2,
              direction: i,
              directionLabel: directionLabels[i]
            })
          } else {
            result.push({
              id: null,
              url: null,
              status: null,
              direction: i,
              directionLabel: directionLabels[i]
            })
          }
        }
      } else {
        // 有图片但没有 addressViews，显示4个空位
        for (let i = 1; i <= 4; i++) {
          const hasLoadingImage = images.some(img => img?.status === 1)
          result.push({
            id: null,
            url: null,
            status: hasLoadingImage ? 1 : null,
            direction: i,
            directionLabel: directionLabels[i]
          })
        }
      }
    } else {
      // images 为空时，显示4个空占位
      for (let i = 1; i <= 4; i++) {
        result.push({
          id: null,
          url: null,
          status: null,
          direction: i,
          directionLabel: directionLabels[i]
        })
      }
    }
  }

  return result
})

const handleDeleteClick = () => {
  emit('delete', props.roleId)
}

const handleVoiceClick = () => {
  emit('voice', props.roleId, props.imageId)
}

const handleCardClick = () => {
  emit('click', props.roleId)
}

const handleTitleChange = async () => {
  isEditing.value = false

  if (!editableTitle.value.trim()) {
    ElMessage.warning('名称不能为空')
    editableTitle.value = props.title || ''
    return
  }
  if (editableTitle.value === props.title) {
    return
  }
  try {
    if (props.roleId) {
      if (props.isAddress) {
        await updateAddress({
          id: props.roleId,
          name: editableTitle.value
        })
      } else {
        await updateRole({
          id: props.roleId,
          name: editableTitle.value
        })
      }
      ElMessage.success('名称更新成功')
      emit('titleChange', editableTitle.value, props.roleId)
    }
  } catch (error) {
    ElMessage.error('名称更新失败')
    editableTitle.value = props.title || ''
  }
}

// 处理图片上传，index 用于标记是第几个位置的图片
const handleImageUpload = (index: number = 0) => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = async (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return

    // 验证文件大小（限制为5MB）
    if (file.size > 5 * 1024 * 1024) {
      ElMessage.error('图片文件大小不能超过5MB')
      return
    }

    // 立即生成本地预览，不等服务端返回
    const localUrl = URL.createObjectURL(file)
    localPreviewUrls.value = { ...localPreviewUrls.value, [index]: localUrl }

    // 上传到服务器
    const formData = new FormData()
    formData.append('imageFile', file)

    try {
      if (props.isAddress) {
        // 地点图使用新的上传方位图接口
        // 获取当前位置的方位图id
        const currentImage = displayImages.value[index]
        const addressViewId = currentImage?.id

        formData.append('id', String(addressViewId || ''))
        formData.append('addressId', String(props.roleId))
        await updateAddressViews(formData)
      } else {
        // 角色图使用 updateRoleImage 接口
        // type: 1-角色主图, 2-角色三视图
        const type = index === 0 ? 1 : 2
        formData.append('id', String(props.roleId))
        formData.append('type', String(type))
        await updateRoleImage(formData)
      }
      ElMessage.success('图片上传成功')
      // 通知父组件刷新数据（服务端数据回来后会覆盖本地预览）
      emit('upload-success', props.roleId)
    } catch (error) {
      ElMessage.error('图片上传失败')
      // 上传失败，清除本地预览
      const newUrls = { ...localPreviewUrls.value }
      delete newUrls[index]
      localPreviewUrls.value = newUrls
    }
  }
  input.click()
}
</script>

<style scoped lang="scss">
.role-card {
  width: calc(50% - 8px);
  padding: 12px;
  background: #1c1c1c;
  border-radius: 8px;
  border: 1px solid #cccccc;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    border-color: var(--color-button-background-linear-green1);
    box-shadow: 0px 0px 20px var(--color-button-background-linear-green1);
  }

  &.role-card--active {
    border-color: var(--color-button-background-linear-green1);
    box-shadow: 0px 0px 20px var(--color-button-background-linear-green1);
  }

  &.address-card {
    width: 100%;
  }

  &__header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;

    .role-name-display {
      flex: 1;
      height: 24px;
      line-height: 24px;
      padding: 0 11px;
      color: #ffffff;
      font-size: 14px;
      cursor: text;
      border-radius: 8px;
      transition: all 0.3s ease;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;

      &:hover {
        background: rgba(0, 255, 245, 0.08);
      }
    }

    .role-name-input {
      flex: 1;

      :deep(.el-input__wrapper) {
        height: 24px;
        background: rgba(0, 255, 245, 0.12);
        box-shadow: 0 0 0 1px rgba(31, 255, 239, 0.45) inset;
        border-radius: 8px;
      }

      :deep(.el-input__inner) {
        height: 24px;
        line-height: 24px;
        color: #ffffff;
        &::placeholder {
          color: rgba(255, 255, 255, 0.5);
        }
      }
    }

    .role-action-btn {
      padding: 0 16px;
      height: 24px;
      color: var(--color-button-background-linear-green1);
      background: var(--color-button-background-transparent);
    }

    .role-delete-btn {
      color: #00ffd0;
    }
  }

  &__images {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;

    &.address-images {
      grid-template-columns: repeat(4, 1fr);
    }

    .role-image-item {
      width: 100%;
      height: 140px;
      border: 1px dashed #cccccc;
      border-radius: 8px;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;

      &:hover {
        border-color: var(--color-button-background-linear-green1);
      }

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .upload-icon {
        position: absolute;
        top: 6px;
        right: 6px;
        width: 28px;
        height: 28px;
        background: rgba(0, 0, 0, 0.6);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.3s ease;
        cursor: pointer;
        backdrop-filter: blur(4px);

        .el-icon {
          font-size: 16px;
          color: #ffffff;
        }

        &:hover {
          background: rgba(0, 0, 0, 0.8);
        }
      }

      &:hover .upload-icon {
        opacity: 1;
      }

      .image-label {
        position: absolute;
        bottom: 6px;
        left: 6px;
        padding: 2px 8px;
        background: rgba(0, 0, 0, 0.6);
        color: #ffffff;
        font-size: 12px;
        border-radius: 4px;
        backdrop-filter: blur(4px);
      }

      .empty-image {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        color: rgba(255, 255, 255, 0.5);
        font-size: 12px;

        .el-icon {
          font-size: 24px;
          margin-bottom: 4px;
        }
      }

      .loading-placeholder {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background-color: rgba(0, 0, 0, 0.3);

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
      }
    }
  }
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
