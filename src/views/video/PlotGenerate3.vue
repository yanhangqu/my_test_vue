<template>
  <div class="drama-idea-generate page-container">
    <div class="nav">
      <div class="title">视频生成-视频完成阶段</div>
    </div>
    <div class="content">
      <div class="radio-button-group">
        <div class="radio-button">
          <h4>{{ plotStyleInfo.size }}</h4>
        </div>
        <div class="radio-button">
          <h4>{{ plotStyleInfo.categoryText }}</h4>
        </div>
        <div class="radio-button">
          <h4>{{ plotStyleInfo.styleText }}</h4>
        </div>
      </div>
      <div class="detail">
        <div>
          <span>视频名称</span><span class="value">{{ plotInfo.name }}</span>
        </div>
      </div>
      <component :episodeItems="plotInfo.episodes" :is="curComponent"></component>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import VideoGenerate from '@/components/video-generate/VideoGenerate.vue'
import { getAllEpisodeVideosById } from '@/api/plot1'
import { useRoute } from 'vue-router'
import type { BaseResponse } from '@/types/api'
import { usePlotStore } from '@/store/plot'
const plotStore = usePlotStore()
const plotStyleInfo = ref(plotStore.plotStyleInfo)
// TODO 通过上一个页面传过来
let curComponent = ref(VideoGenerate)
let plotInfo = ref({
  name: '',
  episodes: []
})
const route = useRoute()
const getPlotInfo = () => {
  getAllEpisodeVideosById({ id: route.query.id || 1 }).then((res: BaseResponse) => {
    const { code, info, msg } = res
    if (code === 0) {
      plotInfo.value = info
    }
  })
}
onMounted(() => {
  getPlotInfo()
})
</script>

<style lang="scss" scoped>
.drama-idea-generate {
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
