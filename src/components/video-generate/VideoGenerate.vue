<template>
  <div class="episode-container">
    <div class="episode">
      <div
        v-for="item in episodeItems"
        class="radio-button"
        :class="{ active: episodeSelected === item.id }"
        @click="episodeClick(item)"
      >
        <h4>第{{ digitToChinese(item.num ? item.num : 1) }}集</h4>
      </div>
    </div>
  </div>
  <div class="shot-container">
    <div class="video-box">
      <video
        ref="videoPlayer"
        controls
        autoplay
        :src="curEpisode.videoUrl"
        class="video-player"
      ></video>
      <div class="handle-btn-box handle-btn-box2">
        <div>生成时间 {{ curEpisode.videoGeneratedTime }}</div>
        <div class="right-btn-box">
          <el-button class="btn generate-shot-btn">历史记录查看</el-button>
          <SvgIcon name="common-download" @click="download" />
          <SvgIcon name="common-favourite" @click="favourite" />
        </div>
      </div>
    </div>
  </div>
  <div class="btn-group">
    <div class="star-log">星币消耗明细</div>
    <!-- <el-button class="btn generate-btn" @click="downloadShotFile">下载剧本所有文件</el-button> -->
    <el-button class="btn generate-btn" @click="downloadAllVideo">下载所有视频</el-button>
    <!-- <el-button class="btn generate-btn" @click="handleGenerate">短剧再处理</el-button> -->
  </div>
</template>

<script lang="ts" setup>
import { ref, watch, computed, onMounted } from 'vue'
import SvgIcon from '../SvgIcon.vue'
import { downloadVideos } from '@/api/plot1'
import { useRoute } from 'vue-router'
import { digitToChinese } from '@/utils/digit-to-chinese'
function generateSimpleId(length = 8) {
  return Math.random()
    .toString(36)
    .slice(2, 2 + length)
    .padEnd(length, '0')
}
const episodeSelected = ref(1)
const props = defineProps({
  episodeItems: {
    type: Array,
    default: () => []
  }
})
watch(
  () => props.episodeItems,
  newVal => {
    if (newVal.length) {
      episodeItems.value = newVal
      episodeClick(episodeItems.value[0])
    }
  },
  { deep: true, immediate: true }
)
const episodeItems = computed(() => {
  let initEpisodeItems = [
    {
      id: generateSimpleId(),
      name: ''
    }
  ]
  if (!props.episodeItems.length) {
    return initEpisodeItems
  } else {
    return JSON.parse(JSON.stringify(props.episodeItems))
  }
})
const curEpisode = ref(episodeItems.value[0])
const curEpisodeIdx = ref(0)
const episodeClick = item => {
  curEpisode.value = item
  curEpisodeIdx.value = episodeItems.value.findIndex(episodeItem => episodeItem.id === item.id)
  episodeSelected.value = item.id
}
// TODO 下载剧集
const download = () => {}

// TODO 收藏
const favourite = () => {}
const handleGenerate = () => {}
const downloadShotFile = () => {}
const route = useRoute()
const downloadAllVideo = () => {
  try {
    downloadVideos({ id: route.query.id }).then(res => {
      const { code, info } = res
      if (code === 0) {
        const url = info
        const a = document.createElement('a')
        a.href = url
        document.body.appendChild(a)
        a.click()
        a.remove()
      }
    })
  } catch (error) {
    console.error('打包失败:', error)
  }
}
onMounted(() => {
  episodeClick(curEpisode.value)
})
</script>

<style lang="scss" scoped>
.episode-container {
  margin-top: 10px;
  margin-bottom: 3px;
  gap: 10px;
  .episode {
    display: flex;
    gap: 10px;
  }
  .radio-button {
    border-radius: 5px;
    color: var(--color-text-black);
    background-color: var(--color-button-background-transparent);
    color: var(--color-text-primary);
    cursor: pointer;
    transition: all 0.3s ease;
    font-size: 14px;
    width: 110px;
    height: 40px;
    line-height: 40px;
    text-align: center;
    font-size: 16px;
  }
  .radio-button:hover {
    color: var(--color-text-title);
  }
  .radio-button.active {
    color: var(--color-text-title);
  }
}
.shot-container {
  overflow: auto;
  width: 1400px;
  .video-box {
    height: 750px;
    margin: 20px 100px 0;
    video {
      height: 670px;
      border-radius: 10px;
      width: 100%;
    }
    .handle-btn-box {
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      .generate-shot-btn {
        min-width: 90px;
        min-height: 30px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 5px;
        text-align: center;
        color: var(--color-text-primary);
        font-size: 12px;
        cursor: pointer;
      }
      .right-btn-box {
        display: flex;
        align-items: center;
        gap: 30px;
        > button,
        > svg {
          cursor: pointer;
        }
      }
    }
    .handle-btn-box2 {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      height: 60px;
      margin: 10px 0;
      padding: 0 20px;
      background: #181c24;
      border-radius: 5px;
      > div {
        &:first-child {
          color: var(--color-text-primary);
        }
      }
    }
  }
}
.btn-group {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}
</style>
