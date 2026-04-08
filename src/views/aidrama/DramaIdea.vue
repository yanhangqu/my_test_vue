<template>
  <div class="drama-idea-container">
    <div class="main-content">
      <div class="title">开启创作专属剧本故事</div>
      <div class="input-area">
        <div class="input-box">
          <textarea
            v-model="dramaObj.prompt"
            placeholder="您可以在这里输入剧本的创意描述，剧情简介，人物小传，故事大纲。或者其他的构想，您所提供的新戏越丰富详细，最终生成的结果质量就越高，效果越佳。
我们建议您按照阶段大纲-剧本-角色-分镜这样生成这样能达到更好的效果～"
            :maxlength="maxChars"
            @input="handleInput"
            class="idea-input"
          ></textarea>
          <div class="input-footer">
            <div class="tags">
              <!-- <div class="imagine-popover-box">
                <el-popover
                  popper-class="popper-imagine-popover"
                  placement="top-start"
                  :width="360"
                  :teleported="false"
                  trigger="click"
                >
                  <template #reference>
                    <el-button size="small" type="primary" class="tag">想象力</el-button>
                  </template>
                  <div class="imagine-popover">
                    <div class="slider-block">
                      <span class="demonstration">想象力</span>
                      <el-slider v-model="dramaObj.imagine" :marks="marks" />
                    </div>
                    <div class="des">
                      想象力将基于您提供的剧本资料自由发挥。想象力越高，AI生成内容越具AI特色；越低则越贴近源文件。
                    </div>
                    <span class="border-bottom"></span>
                    <span class="border-left"></span>
                  </div>
                </el-popover>
              </div> -->
              <BaseSelect1
                v-model:modelValue="plot.selectedType"
                placement="top-start"
                :options="plot.options"
                :placeholder="plot.placeholder"
                @change="onTypeChange"
              />
              <BaseSelect1
                v-model:modelValue="category.selectedType"
                placement="top-start"
                :options="category.options"
                :placeholder="category.placeholder"
                @change="category.selectedType = $event"
              />
            </div>

            <div class="action-buttons">
              <div class="char-counter">{{ currentChars }}/{{ maxChars }}</div>
              <el-upload
                action="#"
                :auto-upload="false"
                :on-change="handleFileChange"
                :show-file-list="false"
                accept=".xls,.xlsx,.pdf,.doc,.docx"
              >
                <el-button class="btn upload-btn">
                  <SvgIcon name="common-upload" class="upload-icon" />
                </el-button>
              </el-upload>
              <el-button
                type="primary"
                @click="startCreation"
                :disabled="disabled"
                class="btn create-btn right-handle-box"
              >
                开始创作
              </el-button>
            </div>
          </div>
        </div>
      </div>
      <div class="reference-list">
        <div class="reference-item" v-for="item in referenceList" :key="item.id">
          <div class="reference-item__content" @click="handleReferenceClick(item)">
            <SvgIcon name="common-star1" />{{ item.description }}
          </div>
        </div>
        <SvgIcon name="common-refresh" size="30" @click="getReference" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import BaseSelect1 from '@/components/common/BaseSelect1.vue'
import { getPlotEnum } from '@/api/work'
import { getReferenceList } from '@/api/plot'
import { usePlotStore } from '@/store/plot'
import SvgIcon from '@/components/SvgIcon.vue'
import { useUserStore } from '@/store/user'
const userStore = useUserStore()
const plotStore = usePlotStore()
const plotFile = ref<UploadUserFile[]>([])
const handleFileChange: UploadProps['onChange'] = uploadFile => {
  plotFile.value = [uploadFile]
  plotStore.setPlotFile(plotFile.value[0].raw)
  router.push({ name: 'AIDaramGenerate' })
}
const onTypeChange = event => {
  plot.value.selectedType = event
  category.value.selectedType = ''
  category.value.options = []
  loadCategoryOptions()
}
const dramaObj = ref({
  imagine: 0,
  prompt: ''
})
const marks = {
  0: '0',
  50: '50',
  100: '100'
}
const formatTooltip = (val: number) => {
  return val / 100
}
// 定义数据
const maxChars = 10000 // 最大字符数
const currentChars = computed(() => dramaObj.value.prompt.length)
const plot = ref({
  selectedType: '',
  options: [],
  placeholder: '类型'
})
const category = ref({
  selectedType: '',
  options: [],
  placeholder: '类别'
})
// 获取剧本类型
const loadOptions = async () => {
  try {
    const data = await getPlotEnum({ type: 2 })
    const options = []
    const items = data.info
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      options.push({ value: item.id, label: item.title })
    }
    plot.value.options = options
  } catch (error) {
    console.log(error)
  }
}
// 获取类别和风格
const loadCategoryOptions = async () => {
  try {
    const data = await getPlotEnum({ type: 2, parentId: plot.value.selectedType })
    const options = []
    const items = data.info
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      options.push({ value: item.id, label: item.title })
    }
    category.value.options = options
  } catch (error) {
    console.log(error)
  }
}
const referenceList = ref([])
const getReference = async () => {
  const { info } = await getReferenceList({ sourceType: 'script' })
  referenceList.value = { ...info.records }
}
const handleReferenceClick = item => {
  dramaObj.value.prompt = item.description
}
onMounted(() => {
  loadOptions()
  // loadCategoryOptions()
  getReference()
  plotStore.clear()
})
// 处理输入
const handleInput = () => {
  // 可以添加输入验证逻辑
}

// 处理文件上传
const handleFileUpload = () => {
  ElMessage.info('文件上传功能待实现')
}

const router = useRouter()
const disabled = ref(false)
// 开始创作
const startCreation = () => {
  if (disabled.value) {
    return
  }
  disabled.value = true
  if (!userStore.token) {
    router.push({ name: 'Login' })
    return
  }
  if (!dramaObj.value.prompt.trim()) {
    ElMessage.warning('请输入创意内容')
    return
  }

  const params = {
    categoryId: plot.value.selectedType,
    type: category.value.selectedType,
    ...dramaObj.value
  }
  plotStore.setPlotStyleInfo(params)
  disabled.value = false
  router.push({ name: 'AIDaramGenerate' })
  ElMessage.success('开始创作中...')
  // 这里可以调用API进行创作
}

// 加载更多结果
const loadMoreResults = () => {
  ElMessage.info('加载更多结果功能待实现')
}
</script>

<style scoped lang="scss">
.drama-idea-container {
  position: relative;
  width: 100%;
  overflow: hidden;
}

.main-content {
  position: relative;
  z-index: 2;
  padding: 40px;
  padding-top: 200px;
  margin: 0 auto;
  color: white;
}

.title {
  font-size: 30px;
  margin-bottom: 36px;
  text-align: center;
}

.input-area {
  height: 380px;
  background: #1c1c1c;
  padding: 24px;
  margin-bottom: 32px;
  // border: 1px solid;
  box-sizing: border-box;
  border-radius: 10px;
  // border-image: var(--color-border-linear-blue) 1;
  margin-left: 12%;
  margin-right: 12%;
}

.input-header {
  margin-bottom: 20px;
}

.input-box {
  position: relative;
  textarea {
    resize: none;
  }
}

.idea-input {
  width: 100%;
  height: 260px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: none;
  color: var(--color-text-title);
  font-size: 16px;
  resize: vertical;
  outline: none;
  transition: all 0.3s ease;
}

.idea-input:focus {
  box-shadow: none;
  border: none;
}

.input-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
}

.tags {
  display: flex;
  gap: 12px;
  .tag {
    width: 120px;
    height: 48px;
    border-radius: 6px;
    background: var(--color-button-background-transparent);
    font-size: 16px;
    color: var(--color-text-title);
  }
}

:deep(.el-popper).popper-imagine-popover {
  background: #08121d !important;
  color: var(--color-text-primary);
  border-radius: 10px;
  padding: 0;
  .el-popper__arrow {
    display: none;
  }
}

.imagine-popover {
  background: #08121d;
  height: 230px;
  padding: 22px 16px;
  position: relative;
  /* 上边框 */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 1px;
    background: var(--color-text-title);
    transform-origin: top center;
    transform: scaleY(0.2);
  }

  /* 右边框 */
  &::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: 1px;
    height: 100%;
    background: var(--color-text-title);
    transform-origin: right center;
    transform: scaleX(0.2);
  }

  /* 下边框 */
  & .border-bottom {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 1px;
    background: var(--color-text-title);
    transform-origin: bottom center;
    transform: scaleY(0.2);
  }

  /* 左边框 */
  & .border-left {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 1px;
    height: 100%;
    background: var(--color-text-title);
    transform-origin: left center;
    transform: scaleX(0.2);
  }

  .slider-block {
    padding-bottom: 20px;
    .demonstration {
      color: var(--color-button-background-linear-green1);
      font-size: 18px;
      margin-bottom: 8px;
    }
  }
  .des {
    font-size: 16px;
    line-height: 1.8;
  }
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 20px;
}

.upload-btn {
  background: var(--color-button-background-transparent);
  color: white;
  width: 50px;
  height: 50px;
  padding: 20px;
  border-radius: 6px;
  transition: all 0.3s ease;
  svg {
    width: 28px;
    height: 23px;
  }
}

.create-btn {
  border-radius: 50px;
  background: var(--color-button-background-linear-green1);
}

.char-counter {
  color: var(--color-text-title);
  font-size: 20px;
}
svg {
  width: 28px;
  height: 27px;
}

.reference-list {
  margin-top: 40px;
  display: flex;
  gap: 30px;
  justify-content: center;
  align-items: center;
  .reference-item {
    color: var(--color-text-title);
    width: 380px;
    text-align: center;
    height: 48px;
    line-height: 48px;
    border-radius: 50px;
    background: var(--color-button-background-transparent);
    padding: 0 30px;
    cursor: pointer;
    .reference-item__content {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      svg {
        margin-top: -2px;
        width: 23px;
        height: 23px;
      }
    }
  }
  svg {
    cursor: pointer;
  }
}
</style>
