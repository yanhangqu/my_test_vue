<template>
  <div class="movie-idea">
    <div class="main-content">
      <LoadingOverlay
        :visible="isCreating"
        :text="`请您稍候3分钟，待生成流程完成后，可前往<资产管理>模块查看生成内容。`"
      />
      <div class="title">开启创作专属影视短剧视频</div>
      <div class="input-area">
        <div class="upload-list-title" v-if="plotFile.length">仅识别附件中的文字</div>
        <div class="input-box">
          <textarea
            v-model="dramaObj.prompt"
            placeholder="您可以在这里输入剧本的创意描述，剧情简介，人物小传，故事大纲。或者其他的构想，您所提供的新戏越丰富详细，最终生成的结果质量就越高，效果越佳。
我们建议您按照阶段大纲-剧本-角色-分镜这样生成这样能达到更好的效果～"
            :maxlength="maxChars"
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
              <div class="style-btn" @click="openStyleModal">
                {{ selectedStyleName || '风格' }}<SvgIcon name="aimovie-arrow-down" />
              </div>
            </div>

            <div class="action-buttons">
              <div class="char-counter">{{ currentChars }}/{{ maxChars }}</div>
              <el-upload
                action="#"
                :auto-upload="false"
                :on-change="handleFileChange"
                :show-file-list="plotFile.length"
                :fileList="plotFile"
                :on-remove="handleRemove"
                accept=".pdf,.doc,.docx"
              >
                <el-button class="btn upload-btn">
                  <SvgIcon name="common-upload" class="upload-icon" />
                </el-button>
              </el-upload>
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
    <RoleStyle
      @style-selected="handleStyleSelected"
      @closeDialog="handleCloseDialog"
      :styleId="dramaObj.style"
      :isStyleModalOpen="isStyleModalOpen"
    />
    <div class="right-handle-box">
      <el-popover
        popper-class="popper-info-popover"
        placement="top"
        :teleported="false"
        trigger="hover"
        content="快速成片将生成所有分镜图。请前往「角色场景」页查看，确认无误后即可生成视频。"
        :width="300"
      >
        <template #reference>
          <SvgIcon name="common-info" />
        </template>
      </el-popover>
      <BaseSelect1
        class="type-select"
        v-model:value="type.selectedType"
        placement="top-start"
        :disabled="isCreating"
        :options="type.options"
        @change="type.selectedType = $event"
        :modelValue="type.selectedType"
      />
      <el-button type="primary" :disabled="isCreating" @click="startCreation" class="btn create-btn"
        ><SvgIcon name="aimovie-star" v-if="type.selectedType" /><span
          v-if="type.selectedType === 1"
          >&nbsp;</span
        >{{ type.selectedType === 1 ? coinCount : ''
        }}<span v-if="type.selectedType === 1">&nbsp;&nbsp;</span>
        {{ type.selectedType === 0 ? '开始创作' : '一键生成' }}
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import BaseSelect1 from '@/components/common/BaseSelect1.vue'
import { usePlotStore } from '@/store/plot'
import { createFilm, getFilmCoinCount } from '@/api/movie'
import { getReferenceList } from '@/api/plot'
import { useUserStore } from '@/store/user'
import SvgIcon from '@/components/SvgIcon.vue'
import LoadingOverlay from '@/components/common/LoadingOverlay.vue'
import RoleStyle from '@/components/ai-movie/RoleStyle.vue'
const isStyleModalOpen = ref(false)
const openStyleModal = () => {
  isStyleModalOpen.value = true
}
const handleCloseDialog = () => {
  isStyleModalOpen.value = false
}
const handleStyleSelected = (id: number, name: string) => {
  dramaObj.style = id
  selectedStyleName.value = name
}
const userStore = useUserStore()
const plotStore = usePlotStore()
// 添加 loading 状态变量
const isCreating = ref(false)
const dramaObj = reactive({
  imagine: 0,
  prompt: '',
  style: 15
})
const selectedStyleName = ref('真人写实')
const marks = {
  0: '0',
  50: '50',
  100: '100'
}
// 定义数据
const maxChars = 10000 // 最大字符数
const currentChars = computed(() => dramaObj.prompt.length)
const type = ref({
  selectedType: 0,
  options: [
    {
      label: '剧本',
      value: 0
    },
    {
      label: '快速成片',
      value: 1
    }
  ]
})
const referenceList = ref([])
const getReference = async () => {
  const { info } = await getReferenceList({ sourceType: 'script' })
  referenceList.value = { ...info.records }
}
const handleReferenceClick = item => {
  dramaObj.prompt = item.description
}
const coinCount = ref(0)
const getCoinCount = async () => {
  const { info } = await getFilmCoinCount()
  coinCount.value = info
}
onMounted(() => {
  getReference()
  getCoinCount()
})
const plotFile = ref<UploadUserFile[]>([])

const handleFileChange: UploadProps['onChange'] = uploadFile => {
  const file = uploadFile.raw
  if (file) {
    // 验证文件类型
    const validExtensions = ['.pdf', '.doc', '.docx']
    const fileName = file.name.toLowerCase()
    const fileExtension = fileName.substring(fileName.lastIndexOf('.'))

    if (!validExtensions.includes(fileExtension)) {
      ElMessage.error('只支持 PDF、DOC、DOCX 格式的文档')
      // 不添加到文件列表
      return
    }
  }

  plotFile.value = [uploadFile]
  plotStore.setPlotFile(plotFile.value[0].raw)
  ElMessage.success('文件上传成功')
}

const handleRemove = (file, list) => {
  plotFile.value = list
}

const router = useRouter()
// 开始创作
const startCreation = async () => {
  if (!userStore.token) {
    router.push({ name: 'Login' })
    return
  }
  if (!dramaObj.prompt.trim() && plotFile.value.length === 0) {
    ElMessage.warning('请输入创意内容')
    return
  }
  try {
    isCreating.value = true
    const params = {
      generateType: type.value.selectedType,
      ...dramaObj
    }
    plotStore.setPlotStyleInfo(params)
    const formPayload = new FormData()
    if (plotFile.value.length) {
      formPayload.append('file', plotFile.value[0].raw)
    }
    Object.entries(params).forEach(([key, value]) => {
      formPayload.append(key, value)
    })
    const { info, msg, code } = await createFilm(formPayload)
    if (info?.id) {
      if (type.value.selectedType === 1) {
        router.push({ name: 'AIMovieVideo', query: { id: info.id, existed: 1, generated: 1 } })
      } else {
        router.push({ name: 'AIMovieScript', query: { id: info.id, existed: 1 } })
      }
    } else {
      ElMessage.error(msg)
    }
  } catch (error) {
    ElMessage.error('生成失败，请稍后再试')
  } finally {
    isCreating.value = false
  }
}
</script>

<style scoped lang="scss">
.movie-idea {
  position: relative;
  width: 100%;
  overflow: hidden;
}

.main-content {
  position: relative;
  z-index: 2;
  padding: 40px;
  padding-top: 150px;
  margin: 0 auto;
  color: white;
  height: 100%;
  width: 100%;
}

.title {
  font-size: 30px;
  margin-bottom: 36px;
  text-align: center;
}
.input-area {
  position: relative;
  height: 380px;
  background: #1c1c1c;
  padding: 24px;
  margin-bottom: 32px;
  box-sizing: border-box;
  border-radius: 8px;
  border: 1px solid;
  border-image: var(--color-border-linear-blue) 1;
  margin-left: 12%;
  margin-right: 12%;
  .upload-list-title {
    position: absolute;
    top: -110px;
    left: 10px;
    z-index: 999;
    color: #05fb9e;
    font-size: 16px;
  }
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
  .style-btn {
    width: 120px;
    padding: 0 12px;
    border-radius: 4px;
    height: 48px;
    line-height: 48px;
    text-align: center;
    background: var(--color-button-background-transparent);
    cursor: pointer;
    > svg {
      width: 12px;
      height: 6px;
      margin-top: -2px;
      margin-left: 12px;
      font-size: 14px;
    }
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
      color: var(--color-text-title);
      font-size: 18px;
      margin-bottom: 8px;
      background: linear-gradient(90deg, #4facfe 0%, #00f2fe 100%);
      background-clip: text;
      -webkit-background-clip: text;
      -webkit-text-fill-color: var(--color-text-transparent);
    }
  }
  .des {
    font-size: 16px;
    line-height: 1.8;
    background: linear-gradient(180deg, #5ee7df 0%, #b490ca 100%);
    background-clip: text;
    -webkit-background-clip: text;
    -webkit-text-fill-color: var(--color-text-transparent);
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
  padding: 8px 16px;
  border-radius: 6px;
  transition: all 0.3s ease;
  svg {
    width: 28px;
    height: 27px;
  }
}

.create-btn {
  border-radius: 50px;
  background: var(--color-button-background-linear-green1);
  > svg {
    width: 17px;
    height: 17px;
  }
}

.char-counter {
  color: var(--color-text-title);
  font-size: 20px;
}

.type-select {
  width: 140px;
}
.reference-list {
  margin-top: 24px;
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
    &:hover {
      background: rgba(255, 255, 255, 0.2);
    }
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

.right-handle-box {
  display: flex;
  align-items: center;
  gap: 12px;
  position: fixed;
  right: 12px;
  top: 12px;
  svg {
    cursor: pointer;
  }
}
:deep(.el-popper).popper-info-popover {
  font-size: 16px;
  top: 70px !important;
}
</style>
