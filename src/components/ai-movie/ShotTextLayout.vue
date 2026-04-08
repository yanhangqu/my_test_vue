<template>
  <div class="shot-text-layout" :class="isExpanded ? 'is-expanded' : 'is-collapsed'">
    <LoadingOverlay :visible="loading" />
    <div class="shot-layout-header">
      <div class="left-content">
        <EpisodeScenePanel
          :refreshEpisodeScenes="refreshEpisodeScenes"
          @sceneClick="handleSceneClick"
          @changeEpisode="handleChangeEpisode"
        />
        <div class="handle-box">
          <div class="action-buttons">
            <el-button class="btn export" icon="Picture" @click="openModal('image')"
              >一键生成首帧图</el-button
            >
            <!-- <el-button class="btn export" icon="VideoCamera" @click="openModal('video')"
              >一键生成视频</el-button
            > -->
            <el-button class="btn export download" icon="Download" @click="exportShots"
              >下载</el-button
            >
            <!-- <el-upload
              action="#"
              :disabled="isUploading"
              :on-success="handleSuccess"
              :on-error="handleError"
              :auto-upload="false"
              :on-change="handleFileChange"
              :file-list="plotFile"
              :show-file-list="false"
              accept=".xls,.xlsx,.pdf,.doc,.docx"
            >
              <el-button class="btn export upload-btn" icon="Upload">上传识别</el-button>
            </el-upload>
            <el-popover
              placement="top"
              trigger="hover"
              content="您已选择重新上传识别文档，需注意，当前集的图片及脚本内容将被清空。"
              :width="300"
            >
              <template #reference>
                <el-icon class="info-icon"><InfoFilled /></el-icon>
              </template>
            </el-popover> -->
          </div>
          <!-- <div class="episode-box">
            <el-button class="btn export download" icon="Download" @click="exportShots"
              >下载</el-button
            >
            集数：{{ data.episodeCount }}集&nbsp;总场景数：{{ data.sceneCount }}个&nbsp;总分镜数：{{
              data.shotCount
            }}个&nbsp;总时长：{{ data.totalDuration }}秒&nbsp;
          </div> -->
        </div>
      </div>
    </div>
    <div class="shot-container">
      <!-- 左侧主内容 -->
      <div class="main-content">
        <ShotGenerate
          ref="shotGenerate"
          :data="movieData"
          :shots="shots"
          :sceneAddress="curSceneAddress"
          :sceneId="curSceneId"
          @expand="handleExpand"
          @delete="handleDeleteShot"
          @sort="handleSortShot"
          @copy="handleCopyShot"
          @save="saveShot"
          @add="handleAddShot"
          @update-scene="handleUpdateScene"
        ></ShotGenerate>
      </div>
      <GenerateShotModal
        v-if="isModalOpen"
        :data="movieData"
        :generateType="generateType"
        @close="isModalOpen = false"
        @confirm="handleConfirm"
      />
    </div>
  </div>
  <el-button type="primary" @click="goToNext" class="btn generate create-btn right-handle-box">
    下一步
  </el-button>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, reactive, watch } from 'vue'
import EpisodeScenePanel from './EpisodeScenePanel.vue'
import LoadingOverlay from '@/components/common/LoadingOverlay.vue'
import {
  updateShot,
  sortShot,
  getStructureTree,
  generateShotVideos,
  generateShotImages,
  addShot,
  deleteShot,
  getShotGenerateStatus,
  exportShotInfo,
  uploadShotFile,
  copyShot
} from '@/api/movie'
import { getShotsTextById } from '@/api/shot'
import { useRoute, useRouter } from 'vue-router'
import GenerateShotModal from '@/components/shot/GenerateVideoModal.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import ShotGenerate from './ShotGenerate.vue'
// TODO Loading遮罩层
const isUploading = ref(false)
const handleSuccess = () => {
  isUploading.value = false
}
const handleError = () => {
  isUploading.value = false
}
// 表单数据
const formData = reactive({
  file: ''
})
let plotInfo = ref({
  name: '',
  episodes: []
})
// const plotFile = ref<UploadUserFile[]>([])
const refreshEpisodeScenes = ref(false)
// const handleFileChange: UploadProps['onChange'] = uploadFile => {
//   plotFile.value = [uploadFile]
//   formData.file = uploadFile.name
//   const formPayload = new FormData()
//   if (plotFile.value.length) {
//     formPayload.append('file', plotFile.value[0].raw)
//   }
//   formPayload.append('isReload', 1)
//   formPayload.append('episodeId', curEpisodeId.value)
//   loading.value = true
//   uploadShotFile(formPayload).then(res => {
//     const { code, info, msg } = res
//     if (code === '0') {
//       loading.value = false
//       ElMessage.success('文件上传成功')
//       // 默认选择当前集数
//       refreshEpisodeScenes.value = true
//     } else {
//       ElMessage.error(msg)
//     }
//   })
// }

// 添加loading状态
const loading = ref(false)
const isModalOpen = ref(false)
const movieData = ref({})
const generateType = ref(null)

const openModal = async type => {
  isModalOpen.value = true
  //  请求剧集结构树接口
  let data
  if (route.name === 'AIMovieShot') {
    data = await getStructureTree({ filmId: route.query.id })
  } else if (route.name === 'AIAnimeShot') {
    data = await getStructureTree({ cartoonId: route.query.id })
  }
  movieData.value = { ...data }
  generateType.value = type
  console.log('movieData:', movieData.value)
}

const exportShots = async () => {
  const link = document.createElement('a')
  link.href = await exportShotInfo({ id: route.query.id })
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const handleConfirm = async (params: any) => {
  isModalOpen.value = false
  ElMessage.success('生成中...')
  console.log('生成参数:', params)
  const type = params.generateType
  delete params.generateType
  const param1 = {
    filmId: route.query.id,
    ...params
  }
  if (type === 'image') {
    await generateShotImages(param1)
  } else {
    // 调用生成接口
    await generateShotVideos(param1)
    // 跳转到创建视频页面
    let name = 'AIMovieVideo'
    if (route.name === 'AIMovieShot') {
      name = 'AIMovieVideo'
    } else if (route.name === 'AIAnimeShot') {
      name = 'AIAnimeVideo'
    }
    router.push({ name: name, query: { id: route.query.id, existed: 1, generated: 1 } })
  }
  handleSceneClick(curSceneId.value)
}
const curSceneId = ref(null)
const curSceneAddress = ref(null)
// 添加轮询相关的响应式变量
const pollingTimer = ref<NodeJS.Timeout | null>(null)
const isPolling = ref(false)

// 修改获取分镜文本的方法
const fetchShotsText = async (id: string) => {
  stopPolling()
  try {
    if (id === null) return
    const { info } = await getShotsTextById({ sceneId: id })
    shots.value = info
    handleChangeShot(0)

    // 检查是否需要开始轮询
    const hasPendingShots = info.some(
      (shot: any) => shot.images && shot.images.some((image: any) => image.status === 1)
    )
    if (hasPendingShots && !isPolling.value) {
      startPolling(id)
    } else if (!hasPendingShots && isPolling.value) {
      stopPolling()
    }
  } catch (error) {
    console.error('获取分镜文本失败:', error)
  }
}

// 添加开始轮询的方法
const startPolling = (id: string) => {
  if (isPolling.value) return

  isPolling.value = true
  console.log('开始轮询分镜文本状态...')

  const poll = async () => {
    try {
      const { info } = await getShotsTextById({ sceneId: id })
      shots.value = info

      // 检查是否还有 status 为 1 的分镜
      const hasPendingShots = info.some(
        (shot: any) => shot.images && shot.images.some((image: any) => image.status === 1)
      )

      if (!hasPendingShots) {
        // 所有分镜都处理完成，停止轮询
        stopPolling()
        console.log('所有分镜处理完成，停止轮询')
      } else {
        // 继续轮询
        pollingTimer.value = setTimeout(poll, 3000) // 每3秒轮询一次
      }
    } catch (error) {
      console.error('轮询分镜文本失败:', error)
      // 出错时继续轮询
      pollingTimer.value = setTimeout(poll, 3000)
    }
  }

  // 立即执行第一次轮询
  pollingTimer.value = setTimeout(poll, 0)
}

// 添加停止轮询的方法
const stopPolling = () => {
  isPolling.value = false
  if (pollingTimer.value) {
    clearTimeout(pollingTimer.value)
    pollingTimer.value = null
  }
}

const stopStatusPolling = () => {
  isPolling.value = false
  if (pollingStatusTimer.value) {
    clearTimeout(pollingStatusTimer.value)
    pollingStatusTimer.value = null
  }
}

const data = ref({
  episodeCount: 0,
  sceneCount: 0,
  shotCount: 0,
  totalDuration: 0
})
const pollingStatusTimer = ref(null)
const checkShotGenerateStatus = async () => {
  try {
    const { info } = await getShotGenerateStatus({ filmId: route.query.id })
    if (info) {
      loading.value = false
      handleSceneClick(curSceneId.value)
    } else {
      shots.value = []
      curSceneId.value = null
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
onMounted(async () => {
  loading.value = true
  // const { info } = await getShotGenerateStatus({ filmId: route.query.id })
  // if (info) loading.value = false
  checkShotGenerateStatus()
  if (route.name === 'AIMovieShot') {
    const { info: info1 } = await getStructureTree({ filmId: route.query.id })
    data.value = { ...info1 }
  } else if (route.name === 'AIAnimeShot') {
    const { info: info1 } = await getStructureTree({ cartoonId: route.query.id })
    data.value = { ...info1 }
  }
})
const route = useRoute()
watch(
  () => route.query.id,
  val => {
    if (val) {
      checkShotGenerateStatus()
    }
  }
)
// 在组件卸载时清理轮询
onUnmounted(() => {
  stopPolling()
  stopStatusPolling()
})
const curEpisodeId = ref('')
const handleChangeEpisode = id => {
  curEpisodeId.value = id
}
const handleSceneClick = async (id, address) => {
  shots.value = []
  curSceneId.value = id
  curSceneAddress.value = address
  fetchShotsText(id)
}
const router = useRouter()
// 模拟分镜数据
const shots = ref([])
const currentShot = ref(shots.value[0])
const handleAddShot = async (index: number) => {
  await addShot({ sceneId: curSceneId.value, shotNum: index + 1 })
  // TODO 前端无感知刷新
  handleSceneClick(curSceneId.value)
  currentShot.value = shots.value[index]
}
const handleUpdateScene = (shotInfo, shotId) => {
  const shotIndex = shots.value.findIndex(shot => shot.id === shotId)
  if (shotIndex !== -1) {
    // 遍历所有传入的图片信息
    shotInfo.forEach(imageInfo => {
      // 查找是否已存在相同id的图片
      const existingImageIndex = shots.value[shotIndex].images.findIndex(
        image => image.id === imageInfo.id
      )
      if (existingImageIndex !== -1) {
        // 如果已存在，更新现有图片信息
        shots.value[shotIndex].images[existingImageIndex] = {
          ...shots.value[shotIndex].images[existingImageIndex],
          ...imageInfo
        }
      } else {
        // 如果不存在，添加新图片
        shots.value[shotIndex].images.push(imageInfo)
      }
    })
  }
}
// 复制场景
const handleCopyShot = async shotId => {
  try {
    loading.value = true
    const { info } = await copyShot({ id: shotId })
    handleSceneClick(curSceneId.value)
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}
const isExpanded = ref(false)
const handleExpand = (value: boolean) => {
  isExpanded.value = value
}
const handleDeleteShot = (shotId: string) => {
  // 剩余一个分镜不让删
  if (shots.value.length <= 1) {
    ElMessage.info('请至少保留一个分镜')
    return
  }
  ElMessageBox.confirm('确定要删除吗？此操作不可撤销！', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    await deleteShot({ id: shotId })
    // TODO 前端无感知刷新
    handleSceneClick(curSceneId.value)
  })
}
const handleSortShot = async (idArray: any[]) => {
  try {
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
const saveShot = async (item, shotIdx) => {
  try {
    // 遍历item,更新shotItem
    const itemMapping = item.reduce((acc, item, index) => {
      let key = item['key']
      //  针对角色特殊处理
      if (item['label'] === '角色') {
        const optionsMap = new Map()
        item.options.forEach((option: any) => {
          optionsMap.set(option.value, option.label)
        })
        // 将匹配的标签收集起来并用逗号分隔
        const labels = item.value
          .map((val: any) => optionsMap.get(val))
          .filter((label: string | undefined) => label !== undefined)
        acc['characterId'] = item.value.join(', ')
        acc['characterName'] = labels.join(',')
      } else if (item['label'] === '地点') {
        const optionsMap = new Map()
        item.options.forEach((option: any) => {
          optionsMap.set(option.value, option.label)
        })
        // 将匹配的标签收集起来并用逗号分隔
        acc['addressId'] = item.value
        acc['addressName'] = optionsMap.get(item.value)
      } else if (item['label'] === '时长' && route.name === 'AIAnimeShot') {
        const optionsMap = new Map()
        item.options.forEach((option: any) => {
          optionsMap.set(option.value, option.label)
        })
        // 将匹配的标签收集起来并用逗号分隔
        acc['duration'] = item.value
        // acc['duration'] = optionsMap.get(item.value)
      } else {
        acc[key] = item['value']
      }
      return acc
    }, {})
    await updateShot(itemMapping)
    shots.value[shotIdx] = { ...shots.value[shotIdx], ...itemMapping }
  } catch (e) {
    console.error(e)
  } finally {
  }
}

const handleChangeShot = (index: number) => {
  currentShot.value = shots.value[index]
}
const goToNext = () => {
  let name = 'AIMovieVideo'
  if (route.name === 'AIMovieShot') {
    name = 'AIMovieVideo'
  } else if (route.name === 'AIAnimeShot') {
    name = 'AIAnimeVideo'
  }
  router.push({
    name: name,
    query: {
      id: route.query.id,
      existed: route.query.existed,
      generated: route.query.generated,
      from: route.query.from
    }
  })
}
</script>

<style scoped>
.shot-container {
  user-select: none;
  display: flex;
  gap: 20px;
  height: calc(100vh - 2px);
}
.main-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  width: 500px;
}
.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.shot-layout-header {
  display: flex;
  gap: 20px;
  .left-content {
    flex: 1;
    display: flex;
    align-items: last baseline;
    justify-content: space-between;
    position: relative;
  }
}
.handle-box {
  position: absolute;
  right: 0;
  top: 40px;
}
.action-buttons {
  display: flex;
  gap: 8px;
  padding-bottom: 8px;
  .upload-btn {
    margin-left: 12px;
  }
}
.export {
  min-height: 48px;
  color: var(--color-button-background-linear-green1);
  background: var(--color-button-background-transparent);
}
.download {
  background: var(--color-button-background-transparent);
  color: var(--color-text-title);
}
.episode-box {
  text-align: right;
  display: flex;
  justify-content: right;
  gap: 10px;
  align-items: center;
}
.info-icon {
  font-size: 16px;
  color: #909399;
  cursor: help;
}

.info-icon:hover {
  color: var(--color-text-title);
}
.preview-section {
  display: flex;
  margin-bottom: 24px;
}

.expanded {
  flex: 1;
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
.shot-text-layout {
  position: relative;
}
.is-expanded {
  width: calc(100% - 500px);
}
.is-collapsed {
  width: 100%;
}
.create-btn {
  min-height: 40px;
  border-radius: 50px;
  background: var(--color-button-background-linear-green1);
}
.right-handle-box {
  display: flex;
  gap: 12px;
  position: fixed;
  right: 12px;
  top: 12px;
}
</style>
