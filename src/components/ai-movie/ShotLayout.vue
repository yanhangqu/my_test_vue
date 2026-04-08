<template>
  <div class="shot-layout">
    <LoadingOverlay :visible="loading" />
    <div class="shot-layout-header">
      <div class="left-content">
        <EpisodeScenePanel @sceneClick="handleSceneClick" />
        <div class="action-buttons">
          <el-button class="btn export" icon="VideoCamera" @click="openModal">一键生成</el-button>
          <el-popover
            popper-class="popper-more-popover"
            placement="bottom-start"
            :width="270"
            :teleported="false"
            trigger="hover"
          >
            <template #reference>
              <el-button class="btn export" icon="Download" @click="exportDialogVisible = true"
                >导出</el-button
              >
            </template>
            <div class="popper-more-content">
              <div @click="publishVideo"><SvgIcon name="aimovie-send-white" />一键发布</div>
              <div @click="handleExportVideo">
                <SvgIcon name="aimovie-export-video" />
                <div class="block">
                  <div class="title">导出成片</div>
                  <div class="des">智能拼接并下载到本地</div>
                </div>
              </div>
              <div @click="handleExportMaterial">
                <SvgIcon name="aimovie-export-material" />
                <div class="block">
                  <div class="title">导出视频素材</div>
                  <div class="des">导出所有视频段并下载到本地</div>
                </div>
              </div>
            </div>
          </el-popover>
        </div>
      </div>
      <div class="flex-placeholder"></div>
    </div>
    <div class="shot-container">
      <!-- 左侧主内容 -->
      <div class="main-content">
        <!-- 视频预览区 -->
        <div class="preview-section" :class="{ expanded: isTimelineCollapsed }">
          <VideoCanvas
            :shot="currentShot"
            :show-subtitle="showSubtitle"
            :start="curShotProgress"
            :isPlaying="isPlaying"
          />
          <!-- 小预览图（右侧缩略） -->
          <!-- <div class="mini-preview">
            <img :src="currentShot?.src" alt="mini-preview" class="mini-img" />
          </div> -->
        </div>

        <!-- 时间轴 -->
        <Timeline
          :sceneId="curSceneId"
          :shots="shots"
          :audioDTO="audioDTO"
          :total-duration="sceneDuration"
          :shotIndexParent="curShotIndex"
          @update:collapsed="handleTimelineCollapse"
          @changeShot="handleChangeShot"
          @seek="handleTimelineSeek"
          @addShot="handleAddShot"
          @removeShot="handleDeleteShot"
          @update:backgroundMusic="handleBackgroundMusic"
          @update:voice="handleVoice"
          @delete-bg-music="handleDeleteBackgroundMusic"
          @sortShot="handleSortShot"
          @cutVideo="handleCutVideo"
        />
      </div>
      <!-- 右侧边栏 -->
      <Sidebar
        :shots="curShotHistory"
        @generate="handleGenerateVideo"
        @apply="handleApply"
        @generate-lip="handleGenerateLip"
        :shot="currentShot"
      />
      <GenerateShotModal
        v-if="isModalOpen"
        :data="movieData"
        :generateType="'video'"
        @close="isModalOpen = false"
        @confirm="handleConfirm"
      />
      <!-- 发布作品弹窗 -->
      <PublishDialog
        v-model:visible="publishDialogVisible"
        :sceneId="curSceneId"
        @publish="handlePublish"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import Sidebar from '@/components/shot/Sidebar.vue'
import VideoCanvas from '@/components/shot/VideoCanvas.vue'
import Timeline from '@/components/shot/Timeline.vue'
import EpisodeScenePanel from './EpisodeScenePanel.vue'
import PublishDialog from '@/views/auth/PublishDialog.vue'
import LoadingOverlay from '@/components/common/LoadingOverlay.vue'
import {
  getHistoryList,
  getShotsById,
  generateVideo,
  getTaskHistoryList,
  updateShot,
  sortShot,
  getStructureTree,
  generateShotVideos,
  addShot,
  deleteShot,
  addSceneMusic,
  deleteSceneMusic,
  addVoice,
  mergeVideo,
  getVideoMeterial,
  getShotGenerateStatus
} from '@/api/movie'
import { useRoute } from 'vue-router'
import GenerateShotModal from '@/components/shot/GenerateVideoModal.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import SvgIcon from '../SvgIcon.vue'
const isTimelineCollapsed = ref(false)
const curShotProgress = ref(0)
const isPlaying = ref(false)
const isModalOpen = ref(false)
const movieData = ref({})

const openModal = async () => {
  isModalOpen.value = true
  let data
  if (route.name === 'AIAnimeVideo') {
    data = await getStructureTree({ cartoonId: route.query.id })
  } else if (route.name === 'AIMovieVideo') {
    data = await getStructureTree({ filmId: route.query.id })
  }
  movieData.value = { ...data }
  console.log('movieData:', movieData.value)
}

const handleConfirm = async (params: any) => {
  isModalOpen.value = false
  ElMessage.success('生成中...')
  console.log('生成参数:', params)
  const param1 = {
    filmId: route.query.id,
    ...params
  }
  // 调用生成接口
  await generateShotVideos(param1)
  handleSceneClick(curSceneId.value)
}
// 监听时间轴的播放进度变化，实现视频预览区的自动切换
const handleTimelineSeek = (isPlay: boolean, shotIndex: number, progressInCurrentShot: number) => {
  isPlaying.value = isPlay
  // 确保索引在有效范围内
  if (progressInCurrentShot) {
    curShotProgress.value = progressInCurrentShot
  }
  if (shotIndex >= 0 && shotIndex < shots.value.length) {
    currentShot.value = shots.value[shotIndex]
  }
}
const curSceneId = ref(null)
const historyShotId = ref(0)
const handleSceneClick = async id => {
  shots.value = []
  curSceneId.value = id
  if (id === null) return
  const { info } = await getShotsById({ sceneId: id })
  shots.value = info.shots
  audioDTO.value = info.audioDTO
  pollShots()
  handleChangeShot(0)
}
let pollingTimer1 = null
const pollingInterval1 = 3000 // 3 seconds, adjust as needed

const pollShots = () => {
  // Clear any existing polling timer
  if (pollingTimer1) {
    clearInterval(pollingTimer1)
  }

  // Start polling
  pollingTimer1 = setInterval(async () => {
    try {
      const { info } = await getShotsById({ sceneId: curSceneId.value })

      // Check if all images and videos have status != 1
      const allImagesDone = info.shots.every(shot => shot.image.status !== 1) ?? true
      const allVideosDone = info.shots?.every(shot => shot.video.status !== 1) ?? true
      shots.value = info.shots
      // 找到当前currentShot,并且进行更新
      currentShot.value = info.shots.find(shot => shot.id === currentShot.value.id)
      audioDTO.value = info.audioDTO
      // If both images and videos are done (or don't exist), stop polling
      if (allImagesDone && allVideosDone) {
        clearInterval(pollingTimer1)
        pollingTimer1 = null

        // Optionally emit an event or update state to indicate polling is complete
        // emit('polling-complete') or update a reactive variable

        console.log('Polling stopped - all images and videos have status != 1')
      }

      // Optionally update the component state with the new info
      // shotsInfo.value = info
    } catch (error) {
      console.error('Error during polling:', error)
      // Optionally stop polling on error or continue
      // clearInterval(pollingTimer)
      // pollingTimer = null
    }
  }, pollingInterval1)
}
const route = useRoute()
const handleGenerateLip = async sourceId => {
  pollTaskHistory(sourceId)
}
const handleGenerateVideo = async filterParams => {
  const params = {
    shotId: historyShotId.value,
    filmId: route.query.id,
    ...filterParams
  }
  const { info } = await generateVideo(params)
  const sourceId = info.sourceId
  // 轮询查历史记录接口
  pollTaskHistory(sourceId)
}
const handleApply = async shot => {
  if (shot.type === 'lipSync') shot.type = 'video'
  const param = shot.type + 'Id'
  let params = {
    id: currentShot.value.id
  }
  params[param] = shot.id
  await updateShot(params)
  pollShots()
  // 在shots中找到当前的shot,更新内容
  let originalShot = shots.value.find(item => item.id === currentShot.value.id)
  originalShot.showType = shot.type
  originalShot[shot.type] = { ...shot }
  if (shot.type === 'video') {
    currentShot.value.video.url = shot.url
    currentShot.value.duration = shot.duration
  } else if (shot.type === 'image') {
    currentShot.value.image.url = shot.url
    currentShot.value.duration = 5
  }
  currentShot.value.showType = shot.type
}
const handleTimelineCollapse = collapsed => {
  isTimelineCollapsed.value = collapsed
  // 这里可以添加其他逻辑，比如调整视频区域大小
}
// 模拟分镜数据
const shots = ref([])
const audioDTO = ref({})
const curShotIndex = ref(0)
const sceneDuration = computed(() => {
  return shots.value.reduce((acc, shot) => acc + shot.duration, 0)
})
const loading = ref(false)
const pollingStatusTimer = ref(null)
const checkShotGenerateStatus = async () => {
  try {
    const { info } = await getShotGenerateStatus({ filmId: route.query.id })
    if (info) {
      loading.value = false
      handleSceneClick(curSceneId.value)
    } else {
      loading.value = true
      // 如果是 false，继续轮询
      pollingStatusTimer.value = setTimeout(() => {
        checkShotGenerateStatus()
      }, 3000) // 3秒后继续轮询
    }
  } catch (error) {
    console.error('获取分镜生成状态失败:', error)
    // 出错时也继续轮询
    pollingStatusTimer.value = setTimeout(() => {
      checkShotGenerateStatus()
    }, 3000)
  }
}
onMounted(() => {
  checkShotGenerateStatus()
  // handleChangeShot(0)
})
onUnmounted(() => {
  stopPolling()
  stopStatusPolling()
})
const currentShot = ref(shots.value[0])
const showSubtitle = ref(true)
const curShotHistory = ref([]) as any

// 轮询函数，直到所有任务状态都不为1
const pollTaskHistory = async sourceId => {
  const pollInterval = 3000 // 轮询间隔，单位毫秒（3秒）

  const checkStatus = async () => {
    try {
      const res = await getTaskHistoryList({ sourceId: sourceId })
      const existingIndex = curShotHistory.value.findIndex(item => item.sourceId === sourceId)

      if (existingIndex === -1) {
        const { sourceId, type, content, duration } = res.info
        for (let j = 0; j < content.length; j++) {
          const item = content[j]
          curShotHistory.value.push({
            sourceId,
            type,
            duration,
            ...item
          })
        }
      }
      // 检查是否所有任务的状态都不为1
      const allCompleted = res.info.content.every(item => item.status !== 1)
      if (allCompleted) {
        curShotHistory.value = curShotHistory.value.map(item => {
          if (item.sourceId === sourceId) {
            const { type, content } = res.info
            for (let j = 0; j < content.length; j++) {
              const item1 = content[j]
              return { ...item, ...item1 }
            }
          } else {
            return item
          }
        })
        // 所有任务都完成，结束轮询
        // TODO 追加到当前对话框中
        console.log('所有任务已完成，结束轮询')
        return true
      } else {
        // 还有任务未完成，继续轮询
        console.log('仍有任务在进行中，继续轮询...')
        return false
      }
    } catch (error) {
      console.error('轮询接口出错:', error)
      // 可以根据需要决定是否继续轮询或结束轮询
      return false
    }
  }

  // 开始轮询
  const poll = async () => {
    const isCompleted = await checkStatus()

    if (!isCompleted) {
      // 如果还有任务未完成，继续轮询
      setTimeout(poll, pollInterval)
    }
  }

  // 启动轮询
  poll()
}
const pollingInterval = ref<NodeJS.Timeout | null>(null)
const isPolling = ref<boolean>(false)

// 轮询获取历史列表
const pollHistoryList = () => {
  if (pollingInterval.value) {
    clearInterval(pollingInterval.value)
  }

  isPolling.value = true

  // 立即执行一次
  checkHistoryStatus()

  // 每2秒轮询一次
  pollingInterval.value = setInterval(checkHistoryStatus, 2000)
}

watch(
  () => currentShot.value?.id,
  newVal => {
    if (newVal && isPlaying.value) getHistory()
  }
)
// 检查历史状态
const checkHistoryStatus = async () => {
  try {
    historyShotId.value = currentShot.value.id
    const res = await getHistoryList({ id: currentShot.value.id })
    const { info } = res

    // 清空当前历史记录
    curShotHistory.value = []

    // 处理返回的数据
    for (let i = 0; i < info.length; i++) {
      const { sourceId, type, content, duration } = info[i]
      for (let j = 0; j < content.length; j++) {
        const item = content[j]
        curShotHistory.value.push({
          sourceId,
          type,
          duration,
          ...item
        })
      }
    }

    // 检查是否所有status都不等于1
    const allStatusNotOne = curShotHistory.value.every(item => item.status !== 1)

    // 如果所有status都不等于1，停止轮询
    if (allStatusNotOne) {
      stopPolling()
      // 可以在这里触发完成事件
      console.log('所有任务已完成')
    }
  } catch (error) {
    console.error('获取历史列表失败:', error)
  }
}
// 停止轮询
const stopPolling = () => {
  if (pollingInterval.value) {
    clearInterval(pollingInterval.value)
    pollingInterval.value = null
  }
  isPolling.value = false
}
const stopStatusPolling = () => {
  if (pollingStatusTimer.value) {
    clearInterval(pollingStatusTimer.value)
    pollingStatusTimer.value = null
  }
  isPolling.value = false
}
const getHistory = () => {
  historyShotId.value = currentShot.value.id
  curShotHistory.value.length = 0
  getHistoryList({ id: currentShot.value.id }).then(res => {
    const { info } = res
    for (let i = 0; i < info.length; i++) {
      const { sourceId, type, content, duration } = info[i]
      for (let j = 0; j < content.length; j++) {
        const item = content[j]
        curShotHistory.value.push({
          sourceId,
          type,
          duration,
          ...item
        })
      }
    }
  })
}
const handleCutVideo = async () => {
  handleSceneClick(curSceneId.value)
}
const handleAddShot = async (index: number) => {
  const { info } = await addShot({ sceneId: curSceneId.value, shotNum: index + 1 })
  const shotItem = { ...info }
  shots.value.splice(index, 0, shotItem)
  handleChangeShot(index)
}
const handleDeleteShot = (shotId: string) => {
  // 剩余一个分镜不让删
  if (shots.value.length <= 1) {
    ElMessage.info('请至少保留一个分镜')
    return
  }
  // 弹框确认是否删除
  ElMessageBox.confirm(
    '确定要删除吗？此操作不可撤销！', // 提示内容
    '警告', // 标题
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning' // 显示警告图标
    }
  ).then(async () => {
    await deleteShot({ id: shotId })
    // 在shots中找到id等于shotId的项目，删除
    const index = shots.value.findIndex(shot => shot.id === shotId)
    if (index !== -1) {
      shots.value.splice(index, 1)
      if (shots.value.length <= index) {
        handleChangeShot(shots.value.length - 1)
      } else {
        handleChangeShot(index)
      }
    }
  })
}
const handleSortShot = async (localShots: any[]) => {
  try {
    shots.value = localShots
    const idArray = localShots.map(item => item.id)
    const params = {
      sceneId: curSceneId.value,
      shotIds: idArray
    }
    const { info } = await sortShot(params)
  } catch (e) {
    console.error(e)
  } finally {
  }
}
const handleChangeShot = (index: number) => {
  curShotIndex.value = index
  currentShot.value = shots.value[index]
  curShotHistory.value = []
  if (!currentShot.value?.id) return
  // 获取当前分镜生成图片和视频的历史记录
  pollHistoryList()
}

const handleBackgroundMusic = async (track: any) => {
  const params = {
    sceneId: curSceneId.value,
    bgMusic: track
  }
  await addSceneMusic(params)
  ElMessage.success('背景音乐添加成功')
  handleSceneClick(curSceneId.value)
}

const handleVoice = async (track: any) => {
  const params = {
    sceneId: curSceneId.value,
    ...track
  }
  await addVoice(params)
  ElMessage.success('画外音添加成功')
  handleSceneClick(curSceneId.value)
}

const handleDeleteBackgroundMusic = async audioType => {
  // 弹框确认是否删除
  ElMessageBox.confirm(
    '确定要删除吗？此操作不可撤销！', // 提示内容
    '警告', // 标题
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning' // 显示警告图标
    }
  ).then(async () => {
    try {
      const params = {
        sceneId: curSceneId.value,
        audioType
      }
      await deleteSceneMusic(params)
      let msg = ''
      if (audioType === 'bgMusic') {
        msg = '背景音乐删除成功'
      } else {
        msg = '画外音删除成功'
      }
      ElMessage.success(msg)
      handleSceneClick(curSceneId.value)
    } catch (error) {
      console.log(error)
    } finally {
    }
  })
}
const publishDialogVisible = ref(false)
/**
 * 1.显示弹窗
 */
const publishVideo = () => {
  publishDialogVisible.value = true
}
// 导出相关
const handleExportVideo = async () => {
  ElMessage.success('视频生成中，请稍等...')
  const { info } = await mergeVideo({ sceneId: curSceneId.value })
  ElMessage.success('视频生成成功')
  const link = document.createElement('a')
  link.href = info
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
// 导出视频素材
const handleExportMaterial = async () => {
  const res = await getVideoMeterial({ id: Number(route.query.id) })
  const blob = res.data ? res.data : res
  const contentDisposition = res.headers['content-disposition']
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = decodeURIComponent(
    contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)[1].replace(/['"]/g, '')
  )
  link.click()
  URL.revokeObjectURL(link.href)
}
</script>

<style scoped>
.shot-container {
  user-select: none;
  display: flex;
  gap: 20px;
  height: calc(100vh - 65px);
}
.main-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 6px 24px;
  width: 500px;
  background: #181c24;
  overflow: auto;
  height: calc(100% - 105px);
}
.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.shot-layout {
  position: relative;
}
.shot-layout-header {
  display: flex;
  gap: 20px;
  .left-content {
    flex: 1;
    display: flex;
    align-items: last baseline;
    justify-content: space-between;
  }
  .flex-placeholder {
    width: 500px;
  }
}
.action-buttons {
  display: flex;
  gap: 8px;
  .export {
    min-height: 48px;
    color: var(--color-button-background-linear-green1);
    background: var(--color-button-background-transparent);
  }
  .popper-more-content {
    > div {
      display: flex;
      justify-content: start;
      align-items: center;
      font-size: 18px;
      cursor: pointer;
      padding: 5px 13px;
      margin-bottom: 10px;
      border-bottom: 1px solid var(--color-button-background-transparent);
      &:last-child {
        margin-bottom: 0;
        border-bottom: 0;
      }
      svg {
        height: 20px;
        width: 20px;
        margin-right: 12px;
      }
      .des {
        font-size: 14px;
        margin-top: 2px;
      }
      &:hover {
        color: var(--color-text-title);
        background: var(--color-button-background-transparent);
      }
    }
  }
}
.preview-section {
  display: flex;
  justify-content: center;
  margin-bottom: 6px;
  flex: 1;
  height: calc(100% - 376px);
}

.expanded {
  position: absolute;
  bottom: 10px;
  /* flex: 1; */
}
.mini-preview {
  background: #181c24;
  border-radius: 5px;
  padding: 10px;
}
.mini-img {
  width: 120px;
  height: 76px; /* 16:9 缩略 */
  padding-bottom: 10px;
  object-fit: cover;
  border-radius: 4px;
  cursor: pointer;
}
</style>
