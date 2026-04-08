<template>
  <div class="plot-generate page-container" v-loading="isUploading" :key="$route.params.type">
    <div class="nav">
      <div class="left-info">
        <div class="title">填写基本信息阶段</div>
        <!-- 文件上传 -->
        <transition name="fade">
          <el-form-item
            prop="music"
            v-if="
              curComponent?.__name === 'ScriptGenerate' || curComponent?.__name === 'ShotGenerate'
            "
          >
            <el-upload
              action="#"
              :disabled="isUploading"
              :on-success="handleSuccess"
              :on-error="handleError"
              :auto-upload="false"
              :on-change="handleFileChange"
              :file-list="plotFile"
              :show-file-list="false"
              accept=".xls,.xlsx"
            >
              <el-button class="btn upload-btn">一键上传识别</el-button>
            </el-upload>
          </el-form-item>
        </transition>
      </div>
      <RightInfo />
    </div>
    <div class="content">
      <div class="detail">
        <div class="tab flex-center">
          <RadioButtonGroup v-model="selectedOption" :options="buttonOptions" />
        </div>
        <div class="name-box">
          <SvgIcon name="common-star" size="38" />
          <span>视频名称</span>
          <el-input v-model="plotInfo.name" style="width: 400px" />
        </div>
      </div>
      <component
        :is="curComponent"
        :episodeItems="plotInfo.episodes"
        @get-drama-name="handleGetDramaName"
        :is-hide-script="true"
      ></component>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, watch } from 'vue'
import RadioButtonGroup from '@/components/common/RadioButtonGroup.vue'
import IdeaOutlineLayout from '@/components/video-generate/IdeaOutlineLayout.vue'
import ScriptGenerate from '@/components/video-generate/ScriptGenerate.vue'
import ShotGenerate from '@/components/video-generate/ShotGenerate.vue'
import EmptyGenerate from '@/components/video-generate/EmptyGenerate.vue'
import RightInfo from '@/components/common/RightInfo.vue'
import SvgIcon from '@/components/SvgIcon.vue'
import { generateShotById, uploadPlotFile } from '@/api/plot1'
import { ElMessage } from 'element-plus'
// TODO Loading遮罩层
const isUploading = ref(false)
const handleSuccess = () => {
  isUploading.value = false
}
const handleError = () => {
  isUploading.value = false
}
let plotInfo = ref({
  name: '',
  episodes: []
})

// TODO 通过上一个页面传过来
// let dramaName = ref('随意吧')
const handleGetDramaName = (name: string) => {
  plotInfo.value.name = name
}
let curComponent = ref(ScriptGenerate)
const selectedOption = ref('juben')
watch(selectedOption, newVal => {
  if (newVal === 'idea-dagang') {
    curComponent.value = IdeaOutlineLayout
  } else if (newVal === 'juben') {
    curComponent.value = ScriptGenerate
  } else if (newVal === 'empty') {
    curComponent.value = EmptyGenerate
  } else if (newVal === 'fenjing') {
    curComponent.value = ShotGenerate
  }
})
const buttonOptions = ref([
  { value: 'idea-dagang', label: '我有创意/大纲' },
  { value: 'juben', label: '我有剧本' },
  { value: 'fenjing', label: '我有分镜' },
  { value: 'empty', label: '创建空文档' }
])
const plotFile = ref<UploadUserFile[]>([])
// 表单数据
const formData = reactive({
  file: ''
})
const handleFileChange: UploadProps['onChange'] = uploadFile => {
  plotFile.value = [uploadFile]
  formData.file = uploadFile.name
  const formPayload = new FormData()
  if (plotFile.value.length) {
    formPayload.append('file', plotFile.value[0].raw)
  }
  uploadPlotFile(formPayload).then(res => {
    const { code, info, msg } = res
    if (code === 0) {
      plotInfo.value = info
      ElMessage.success('文件上传成功')
    } else {
      ElMessage.error(msg)
    }
  })
}
</script>

<style lang="scss" scoped>
.plot-generate {
  .nav {
    display: flex;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 45px;
    .left-info {
      display: flex;
      gap: 20px;
      align-items: center;
      :deep(.el-form-item) {
        margin-bottom: 0;
      }
      .upload-btn {
        background: var(--color-button-background-linear-brightpink);
      }
    }
  }
  .content {
    .detail {
      font-size: 18px;
      .tab {
        margin-bottom: 20px;
        :deep(.radio-button-group) {
          gap: 0;
          .radio-btn {
            width: 250px;
            height: 50px;
            font-size: 14px;
            border-radius: 0;
            &.active,
            &:hover {
              background: var(--color-button-background-linear-mintblue);
            }
          }
        }
        :deep(.el-button + .el-button) {
          margin-left: 0;
        }
      }
      .name-box {
        span {
          margin-right: 10px;
        }
      }
    }
  }
  .textarea-container {
    display: flex;
    gap: 12px;
    > div {
      flex: 1;
      :deep(.custom-textarea-selector) {
        .header-row {
          margin: 16px 0;
        }
      }
    }
  }
}
</style>
