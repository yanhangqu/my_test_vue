<template>
  <div class="drama-idea-generate page-container">
    <div class="nav">
      <div class="title">处理脚本分镜视频</div>
    </div>
    <div class="content">
      <div class="radio-button-group">
        <div class="radio-button">
          <h4>{{ plotStyleInfo?.size }}</h4>
        </div>
        <div class="radio-button">
          <h4>{{ plotStyleInfo?.categoryText }}</h4>
        </div>
        <div class="radio-button">
          <h4>{{ plotStyleInfo?.styleText }}</h4>
        </div>
      </div>
      <div class="detail">
        <div class="name-box">
          <span>视频名称</span>
          <el-input v-model="plotInfo.name" style="width: 400px" />
          <el-upload
            style="display: flex; gap: 10px; align-items: center; margin-left: 10px"
            action="#"
            :on-change="handleChange"
            :on-remove="handleRemove"
            :auto-upload="false"
            :show-file-list="true"
            accept=".mp3"
          >
            <el-button
              class="btn"
              v-if="showUploadButton"
              style="
                min-height: 32px;
                background: rgba(255, 255, 255, 0.1);
                color: #ffffff;
                border-radius: 5px;
              "
              ><el-icon><Upload /></el-icon>选择背景音乐</el-button
            >
          </el-upload>
        </div>
      </div>
      <component
        :is="curComponent"
        :episodeItems="plotInfo.episodes"
        :is-hide-style="true"
        @get-drama-name="handleGetDramaName"
      ></component>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import ShotGenerate from '@/components/video-generate/ShotGenerate.vue'
import { getVideoById } from '@/api/plot1'
import { useRoute } from 'vue-router'
import { usePlotStore } from '@/store/plot'
const plotStore = usePlotStore()
const plotStyleInfo = ref(plotStore.plotStyleInfo)
// TODO 通过上一个页面传过来
let plotInfo = ref({
  name: '',
  episodes: []
})
const handleGetDramaName = (dramaName: string) => {
  plotInfo.value.name = dramaName
}
// TODO 通过上一个页面传过来
let curComponent = ref(ShotGenerate)
const route = useRoute()
const getPlotInfo = () => {
  getVideoById({ id: route.query.id }).then(res => {
    const { code, info, msg } = res
    if (code === 0) {
      plotInfo.value = info
    }
  })
}

const showUploadButton = ref(true)
let fileList = ref([])
const handleChange = (file, fileList) => {
  fileList.value = fileList
  showUploadButton.value = fileList.length === 0
}
const handleRemove = (file, fileList) => {
  fileList.value = fileList
  showUploadButton.value = fileList.length === 0
}
onMounted(() => {
  getPlotInfo()
})
</script>

<style lang="scss" scoped>
.drama-idea-generate {
  :deep(.el-upload-list) {
    margin: 0;
    .el-upload-list__item {
      margin: 0;
      &:hover {
        background: var(--color-button-background-transparent);
      }
      .el-upload-list__item-name {
        width: 200px;
        font-size: 16px;
        .el-icon {
          color: var(--color-text-title);
        }
        color: var(--color-text-title);
      }
    }
  }
  .content {
    .radio-button-group {
      display: flex;
      gap: 10px;
      margin-bottom: 15px;
      .radio-button {
        border-radius: 5px;
        color: var(--color-text-black);
        background-color: var(--color-button-background-transparent);
        color: var(--color-text-title);
        cursor: pointer;
        transition: all 0.3s ease;
        font-size: 14px;
        width: 110px;
        height: 40px;
        line-height: 40px;
        text-align: center;
        font-size: 16px;
      }
    }
    .episode-container {
      margin-top: 15px !important;
    }
    .detail {
      font-size: 18px;
      > div {
        display: flex;
        margin-bottom: 20px;
        &:last-child {
          margin-bottom: 0;
        }
        > span {
          &:first-child {
            margin-right: 10px;
          }
        }
        .value {
          font-size: 18px;
          color: var(--color-text-primary);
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
