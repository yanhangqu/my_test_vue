<!-- src/components/ai-commerce/EcommerceVideo.vue -->
<template>
  <div class="aiecommerce-video">
    <div class="model-box">
      <div
        class="model-item"
        :class="{ 'is-active': selectedModelType === 'SINGLE_IMAGE' }"
        @click="changeMode('1')"
      >
        商品图一键成片
      </div>
      <div
        class="model-item"
        :class="{ 'is-active': selectedModelType === 'MULTI_IMAGE' }"
        @click="changeMode('4')"
      >
        多图一键成片
      </div>
    </div>
    <MultiClothesUploader
      @delete="onMultiDelete"
      @upload="onMultiUpload"
      :selected="selectedClothes?.img"
      typeId="10"
      v-if="selectedModelType === 'MULTI_IMAGE'"
    />
    <div class="single">
      <ClothesUploader
        @upload="onUpload"
        :selected="selectedClothes?.img"
        typeId="10"
        v-if="selectedModelType === 'SINGLE_IMAGE'"
      />
    </div>
    <div class="section scene-section">
      <span>商品视频描述</span>
      <div class="textarea-box">
        <LoadingOverlay :visible="loading" :text="`生成中......`" />
        <textarea
          placeholder="上传商品图，补充商品信息和视频元素（人物、场景、动作）。请避免使用真人或 IP 形象，以确保生成功"
          v-model="promptContent"
          @blur="handleBlur"
          class="idea-input"
        ></textarea>
        <div class="input-footer">
          <div class="tags">
            <div
              class="prompt-btn"
              @click="isUploadProductImage"
              v-if="selectedModelType === 'SINGLE_IMAGE'"
            >
              <SvgIcon name="aiecommerce-guide" />提示词向导
            </div>
            <div class="prompt-btn" @click="changePromptMode">
              <SvgIcon name="aiecommerce-modify" />提示词润色
            </div>
            <!-- <el-popover
              popper-class="popper-more-popover"
              placement="top-start"
              :width="300"
              :teleported="false"
              trigger="hover"
            >
              <template #reference>
                <span><SvgIcon name="aiecommerce-modify" />提示词润色</span>
              </template>
              <div class="popper-more-content">
                <div
                  v-for="mode in promptModes"
                  :key="mode.key"
                  @click="changePromptMode(mode.key)"
                >
                  <SvgIcon :name="mode.icon" class="mode-icon" />{{ mode.name }}
                  <p>{{ mode.description }}</p>
                </div>
              </div>
            </el-popover> -->
          </div>
        </div>
      </div>
    </div>
    <p>
      <span v-if="selectedModelType === 'SINGLE_IMAGE'">禁止上传人物图片，上传人物会失败。</span
      >图片大小：不超过10 MB。 图片分辨率：360≤图像边长≤2000，单位像素。
    </p>
    <PromptGuide
      v-model:visible="isPromptGuideVisible"
      @confirm="handleConfirm"
      v-if="selectedModelType === 'SINGLE_IMAGE'"
      :url="selectedClothes?.img[0]"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, Ref, reactive, watch } from 'vue'
import PromptGuide from '@/components/ai-commerce/PromptGuide.vue'
import { ElMessageBox } from 'element-plus'
import ClothesUploader from '@/components/ai-commerce/ClothesUploader.vue'
import MultiClothesUploader from '@/components/ai-commerce/MultiClothesUploader.vue'
import { getPromptExpand } from '@/api/ecommerce'
import LoadingOverlay from '@/components/common/LoadingOverlay.vue'
const loading = ref(false)
const props = defineProps<{
  shareId: string
  description: string
  image: string
  tabType: string
}>()
const emit = defineEmits(['select', 'upload', 'change', 'blur'])
watch(
  () => props.shareId,
  newValue => {
    // 打开发布作品弹窗
    console.log('share')
  }
)
watch(
  () => [props.image, props.description, props.tabType],
  ([newImage, newDescription, newTabType]) => {
    if (newImage) {
      selectedModelType.value = newTabType
      promptContent.value = newDescription
      handleBlur()
      const images = newImage ? newImage.split(',') : []
      selectedClothes.value = { id: '', img: images }
      emit('upload', selectedClothes.value.img.join(','))
    }
  }
)
// 判断是否上传了商品图
const isUploadProductImage = () => {
  if (selectedClothes?.value.img[0]) {
    showPromptGuide()
  } else {
    ElMessageBox.alert(
      '上传商品图后，AI 将自动识别产品信息，优化提示词，实现更优质的商品视频生成效果。', // 提示内容
      '需上传商品图',
      {
        confirmButtonText: '已知晓',
        type: 'warning'
      }
    ).then(async () => {})
  }
}
const isPromptGuideVisible = ref(false)
const showPromptGuide = () => {
  isPromptGuideVisible.value = true
}
const promptContent = ref('')
const handleBlur = () => {
  emit('blur', promptContent.value)
}
const handleConfirm = (content: any) => {
  console.log('选中的提示词:', content)
  // 处理选中的提示词
  promptContent.value = content
  isPromptGuideVisible.value = false
  emit('select', content)
}
const selectedModelType = ref('SINGLE_IMAGE')
const changeMode = (typeId: string) => {
  if (typeId === '1') {
    selectedModelType.value = 'SINGLE_IMAGE'
  } else {
    selectedModelType.value = 'MULTI_IMAGE'
  }
  promptContent.value = ''
  selectedClothes.value = { id: '', img: [] }
  emit('change', selectedModelType.value)
}

const promptModes = reactive([
  {
    key: 'simple',
    icon: 'aiecommerce-simple',
    name: '简单',
    description: '最简单的结构，模型自由发挥都高'
  },
  {
    key: 'standard',
    icon: 'aiecommerce-standard',
    name: '标准',
    description: '标准结构，适合大多数场景，模型发挥适中'
  },
  {
    key: 'detail',
    icon: 'aiecommerce-detail',
    name: '详细',
    description: '更丰富的细节和维度控制，模型发挥程度较小'
  }
])
const changePromptMode = async (mode?: string) => {
  // 提示词润色逻辑
  if (!promptContent.value) {
    ElMessageBox.alert('请输入提示词', '提示', {
      confirmButtonText: '已知晓',
      type: 'warning'
    }).then(async () => {})
    return
  }
  loading.value = true
  const { info } = await getPromptExpand({ prompt: promptContent.value })
  promptContent.value = info
  loading.value = false
  handleBlur()
}

// 定义响应式数据
const selectedClothes = ref({ id: '', img: [] })

const onMultiDelete = (type: string, url: string) => {
  selectedClothes.value.img.splice(
    selectedClothes.value.img.findIndex(item => item === url),
    1
  )
}
const onMultiUpload = (type: 'product', url: string, id?: string) => {
  if (selectedClothes.value) {
    selectedClothes.value.img.push(url)
    emit('upload', selectedClothes.value.img.join(','))
    if (id) selectedClothes.value.id = id
  }
  console.log(`Uploading ${type}`)
}
const onUpload = (type: 'top' | 'bottom' | 'suit' | 'product', url: string, id?: string) => {
  if (selectedClothes.value) {
    selectedClothes.value.img[type === 'bottom' ? 1 : 0] = url
    emit('upload', url)
    if (id) selectedClothes.value.id = id
  }
  console.log(`Uploading ${type}`)
}
</script>

<style scoped lang="scss">
:deep(.loading-overlay) {
  top: 0px !important;
}
.aiecommerce-video {
  display: flex;
  flex-direction: column;
  height: calc(100% - 102px);
  padding-top: 20px;
  background-color: #0a0a0a;
  color: white;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  .single {
    :deep(.upload-area) {
      padding-left: 0 !important;
      .upload-btn {
        width: 100% !important;
        height: 220px;
      }
    }
  }
}

.section {
  flex: 1;
  margin-bottom: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  position: relative;
  .textarea-box {
    height: 100%;
    width: 100%;
    background: var(--color-button-background-transparent);
    padding: 20px;
    border-radius: 8px;
    position: relative;
  }
  .idea-input {
    width: 100%;
    height: calc(100% - 30px);
    background: none;
    padding: 0;
    border: none;
    font-size: 16px;
    resize: none;
    outline: none;
    color: white;
    transition: all 0.3s ease;
    &::placeholder {
      color: #87929c;
    }
  }
  .input-footer {
    position: absolute;
    bottom: 8px;
    right: 12px;
    .tags {
      display: flex;
      justify-content: start;
      flex-direction: row;
      gap: 12px;

      svg {
        margin-right: 8px;
      }
      font-size: 12px;
      .prompt-btn,
      .el-tooltip__trigger {
        width: 120px;
        height: 34px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 8px;
        background: var(--color-button-background-transparent);
        cursor: pointer;
        &:hover {
          opacity: 0.8;
        }
      }
    }
    :deep(.el-popper).popper-more-popover {
      background: #212121 !important;
    }
    .popper-more-content {
      font-size: 12px;
      > div {
        cursor: pointer;
        margin-bottom: 12px;
        &:hover {
          opacity: 0.8;
        }
        .mode-icon {
          margin-right: 8px;
        }
        p {
          padding-left: 24px;
          padding-top: 4px;
        }
      }
    }
  }
}

.model-box {
  padding: 12px 0;
  display: flex;
  gap: 40px;
  > div {
    padding: 0 12px;
    height: 34px;
    line-height: 34px;
    border-radius: 6px;
    cursor: pointer;
    &.is-active,
    &:hover {
      background: var(--color-button-background-transparent);
    }
  }
}

h3 {
  color: #00bfff;
  font-size: 16px;
  margin-bottom: 20px;
  font-weight: normal;
}

.preview-box {
  position: relative;
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
  border-radius: 8px;
  overflow: hidden;

  .preview-img {
    width: 100%;
    height: 400px;
    object-fit: cover;
  }

  .actions {
    position: absolute;
    bottom: 10px;
    right: 10px;
    display: flex;
    gap: 10px;

    .btn {
      padding: 6px 12px;
      background: rgba(0, 0, 0, 0.7);
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;

      &:hover {
        background: rgba(0, 0, 0, 0.9);
      }
    }
  }
}

.generate-section {
  text-align: center;
  margin-bottom: 20px;

  .generate-btn {
    padding: 12px 24px;
    background: linear-gradient(90deg, #2af598 0%, #009efd 100%);
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-size: 16px;
    transition: all 0.3s ease;

    &:hover:not(:disabled) {
      opacity: 0.9;
      transform: translateY(-1px);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }
}

.video-preview {
  margin-top: 20px;

  .video-player {
    width: 100%;
    max-width: 640px;
    margin: 0 auto;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  }

  .video-actions {
    display: flex;
    justify-content: center;
    gap: 10px;
    margin-top: 15px;

    .btn {
      padding: 8px 16px;
      background: rgba(0, 0, 0, 0.7);
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;

      &:hover {
        background: rgba(0, 0, 0, 0.9);
      }
    }
  }
}

p {
  font-size: 12px;
}
</style>
