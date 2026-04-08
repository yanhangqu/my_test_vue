<template>
  <div class="script-generate" :class="isExpanded ? 'is-expanded' : 'is-collapsed'">
    <LoadingOverlay :visible="loading" :text="'加载中...'" />
    <div class="script-title">
      <el-icon @click="goBack()"><ArrowLeftBold /></el-icon>
      <div>
        <span class="value">{{ form.title }}</span>
      </div>
      <div>
        <span class="label">剧本类型</span><span class="value">{{ form.categoryName }}</span>
      </div>
      <div>
        <span class="label">类别</span><span class="value">{{ form.typeName }}</span>
      </div>
    </div>
    <!--集数拖拽-->
    <div class="episode-container">
      <SvgIcon name="common-star" size="24" />
      <DragList
        v-model="episodeItems"
        group="episodeTasks"
        @drag-start="logDragStart"
        @drag-end="logDragEnd"
        @add-item="addEpisodeItem"
        @delete-item="deleteEpisodeItem"
      >
        <template #item="{ item, index }">
          <el-button
            class="btn radio-button"
            :class="{ active: episodeSelected === item?.id }"
            @click="episodeClick(item)"
          >
            <h4>第{{ digitToChinese(index + 1) }}集</h4>
          </el-button>
        </template>
      </DragList>
      <!-- <div class="add-btn" @click="handleAddEpisode"><span>＋</span></div> -->
    </div>

    <!--场景卡片-->
    <div class="scene-panel-container">
      <div class="header-row">
        <div>
          <span class="title" style="margin-right: 100px">
            <SvgIcon name="common-star" size="24" style="margin-right: 10px" />
            剧本描述
            <!--标题-->
            &nbsp;&nbsp;
            <div class="episode-title">
              第{{ digitToChinese(curEpisodeIdx + 1) }}集：{{ curEpisode.episodeTitle }}
            </div>
          </span>
          <!-- <span class="title">搜索</span
          ><el-select
            v-model="activeSection"
            @change="handleSelectChange"
            placeholder="请选择"
            style="width: 200px"
          >
            <el-option
              v-for="(scene, sceneIndex) in curEpisode.scenes"
              :key="scene.id"
              :label="`场景${sceneIndex + 1}`"
              :value="scene.id"
            />
          </el-select> -->
        </div>
        <div class="right-btn-box">
          <el-button @click="download" class="btn export-btn"> 一键下载 </el-button>
          <el-button class="btn export-btn" @click="showSceneCountModal = true"
            >一键设置场景分镜数</el-button
          >
          <el-button class="btn export-btn" @click="rewrite">一键重写</el-button>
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
            <el-button class="btn export-btn">一键上传识别</el-button>
          </el-upload> -->
        </div>
      </div>
      <div class="card-container" ref="content">
        <SceneDragList
          v-model="sceneData"
          group="sceneTasks"
          :disabled="isDraggableDisabled"
          @drag-start="sceneDragStart"
          @drag-end="sceneDragEnd"
        >
          <template #item="{ item, index }">
            <ScenePanel
              :scene-data="item"
              :scene-index="index"
              :scene-title-label="'场景' + (index + 1)"
              :scene-id="sceneIds[index]"
              :showExpandButton="false"
              :key="index"
              :placeContent="insertContent"
              @edit="editScene"
              @add="addScene"
              @copy="copyScene"
              @delete="handleDeleteSceneClick"
              @save="saveScene"
              @expand="expandAIChat"
            />
          </template>
        </SceneDragList>
      </div>
    </div>
    <div class="right-handle-box">
      <el-button
        type="primary"
        @click="handleGenerate"
        class="btn generate create-btn"
        :disabled="loading"
      >
        下一步
      </el-button>
    </div>
    <!-- 弹窗组件 -->
    <SceneCountModal
      v-if="showSceneCountModal"
      @close="showSceneCountModal = false"
      @confirm="handleConfirm"
    />
    <!-- 弹窗组件 -->
    <CharacterSelectModal
      :scriptId="route.query.id"
      :visible="isModalVisible"
      @update:visible="isModalVisible = $event"
    />
    <!-- AI对话助手 -->
    <AIChat
      ref="aiChatRef"
      title="恒星小助手"
      placeholder="去创作遇到困难，尝试给恒星AI发送消息吧！"
      :context="chatContext"
      @message-sent="handleMessageSent"
      @ai-replied="handleAIReplied"
      @expanded="handleExpanded"
      @collapsed="handleCollapsed"
      @use="handleUse"
    />
  </div>
</template>

<script lang="ts" setup>
import {
  ref,
  reactive,
  nextTick,
  onMounted,
  onUnmounted,
  onActivated,
  onDeactivated,
  watch
} from 'vue'
import ScenePanel from '@/components/common/ScenePanel.vue'
import { useRoute, useRouter } from 'vue-router'
import DragList from '@/components/common/DragList.vue'
import SceneDragList from '@/components/common/SceneDragList.vue'
import SceneCountModal from './SceneCountModal.vue'
import { throttle } from 'lodash-es'
import CharacterSelectModal from './CharacterSelectModal.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { digitToChinese } from '@/utils/digit-to-chinese'
import {
  generateEpisodesById,
  getEpisodesByScriptId,
  getScenesByEpisode,
  createScene,
  deleteScene,
  createEpisode,
  deleteEpisode,
  sortEpisodes,
  rewriteScene,
  setSceneCount,
  sortScenes,
  updateScene,
  exportPlot,
  uploadPlotFile
} from '@/api/plot'
import LoadingOverlay from '@/components/common/LoadingOverlay.vue'
// 添加Loading图标
import { Loading } from '@element-plus/icons-vue'
import AIChat from '@/components/AIChat.vue'
const isExpanded = ref(false)
const aiChatRef = ref<InstanceType<typeof AIChat> | null>(null)
const chatContext = ref({})
const router = useRouter()
const route = useRoute()
const showSceneCountModal = ref(false)
// 添加loading状态
const loading = ref(false)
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
const plotFile = ref<UploadUserFile[]>([])
const handleFileChange: UploadProps['onChange'] = uploadFile => {
  plotFile.value = [uploadFile]
  formData.file = uploadFile.name
  const formPayload = new FormData()
  if (plotFile.value.length) {
    formPayload.append('file', plotFile.value[0].raw)
  }
  formPayload.append('episodeId', curEpisode.value.id)
  loading.value = true
  uploadPlotFile(formPayload).then(res => {
    const { code, info, msg } = res
    if (code === '0') {
      loading.value = false
      ElMessage.success('文件上传成功')
      episodeClick(curEpisode.value)
    } else {
      ElMessage.error(msg)
    }
  })
}
// 封装显示和隐藏loading的方法
const showLoading = () => {
  loading.value = true
}

const hideLoading = () => {
  loading.value = false
}

const handleConfirm = async count => {
  try {
    showLoading()
    const params = {
      episodeId: curEpisode.value.id,
      shotCount: count
    }
    const { info } = await setSceneCount(params)
    if (info) ElMessage.success('设置分镜数量成功')
    episodeClick(curEpisode.value)
  } catch (e) {
    console.error(e)
  } finally {
    hideLoading()
  }
}

const goBack = () => {
  router.go(-1)
}

function generateSimpleId(length = 8) {
  return Math.random()
    .toString(36)
    .slice(2, 2 + length)
    .padEnd(length, '0')
}

const activeSection = ref('')
const content = ref(null)
// TODO 带节流的滚动处理
const handleSelectChange = throttle(async sectionId => {
  await nextTick()
  const el = document.getElementById(sectionId)
  if (el) {
    const relativeTop = el.getBoundingClientRect().top - content.value.getBoundingClientRect().top
    const scrollTop = content.value.scrollTop
    content.value.scrollTo({ top: scrollTop + relativeTop, behavior: 'smooth' })
  }
}, 300)

const episodeSelected = ref('')
const episodeItems = ref([
  {
    id: generateSimpleId(),
    name: '',
    scenes: [
      {
        id: generateSimpleId(),
        name: '',
        role: '',
        roleDes: '',
        sceneDes: '',
        plot: '',
        other: ''
      }
    ]
  }
])

const curEpisode = ref(episodeItems.value[0])
const curEpisodeIdx = ref(0)
const form = ref({
  title: '',
  categoryName: '',
  typeName: ''
})

watch(
  () => route.query.id,
  val => {
    if (val) {
      getEpisodes()
    }
  }
)

const getEpisodes = async () => {
  if (route.query?.existed === '1') {
    showLoading()
    const { info } = await getEpisodesByScriptId({ scriptId: route.query.id })
    form.value = { ...info }
    episodeItems.value = [...info.episodes]
    curEpisode.value = episodeItems.value[0]
    episodeClick(curEpisode.value)
  } else {
    try {
      showLoading()
      const { info } = await generateEpisodesById({ scriptId: route.query.id })
      form.value = { ...info }
      episodeItems.value = [...info.episodes]
      curEpisode.value = episodeItems.value[0]
      episodeClick(curEpisode.value)
    } catch (e) {
      console.error(e)
    } finally {
      hideLoading()
    }
  }
}
onMounted(async () => {
  console.log('组件挂载')
  getEpisodes()
})

onUnmounted(() => {
  console.log('组件卸载')
})

onActivated(() => {
  console.log('组件激活')
})

onDeactivated(() => {
  console.log('组件失活')
})
const rewrite = async () => {
  try {
    showLoading()
    const params = { episodeId: curEpisode.value.id }
    await rewriteScene(params)
    ElMessage.success('重写成功')
    episodeClick(curEpisode.value)
  } catch (e) {
    console.error(e)
  } finally {
    hideLoading()
  }
}

const sceneData = ref([])
const sceneIds = ref([])

const episodeClick = async item => {
  try {
    showLoading()
    sceneData.value.length = 0
    sceneIds.value.length = 0
    curEpisode.value = item
    curEpisodeIdx.value = episodeItems.value.findIndex(episodeItem => episodeItem.id === item.id)

    if (episodeItems.value.length) {
      // 根据剧集获取剧集下的场景
      const { info } = await getScenesByEpisode({ episodeId: item.id })
      const scenes = info
      curEpisode.value.scenes = scenes
      for (let i = 0; i < scenes.length; i++) {
        let scene = scenes[i]
        let sceneItem = [
          {
            label: '场景',
            value: scene['sceneName'],
            key: 'sceneName'
          },
          {
            label: '角色',
            value: scene['characters'],
            key: 'characters'
          },
          {
            label: '场景描述',
            value: scene['sceneDesc'],
            key: 'sceneDesc'
          },
          {
            label: '事件',
            value: scene['event'],
            key: 'event'
          },
          {
            label: '对白',
            value: scene['notes'],
            key: 'notes'
          },
          {
            label: '镜头数',
            value: scene['shotCount'],
            key: 'shotCount'
          },
          {
            label: 'ID',
            value: scene['id'],
            key: 'id'
          }
        ]
        sceneData.value.push(sceneItem)
        sceneIds.value.push(scene.id)
      }
    } else {
      const scenes = item.scenes
      for (let i = 0; i < scenes.length; i++) {
        let scene = scenes[i]
        let sceneItem = [
          {
            label: '场景',
            value: scene['sceneName'],
            key: 'sceneName'
          },
          {
            label: '角色',
            value: scene['characters'],
            key: 'characters'
          },
          {
            label: '场景描述',
            value: scene['sceneDesc'],
            key: 'sceneDesc'
          },
          {
            label: '事件',
            value: scene['event'],
            key: 'event'
          },
          {
            label: '对白',
            value: scene['notes'],
            key: 'notes'
          },
          {
            label: '镜头数',
            value: scene['shotCount'],
            key: 'shotCount'
          },
          {
            label: 'ID',
            value: scene['id'],
            key: 'id'
          }
        ]
        sceneData.value.push(sceneItem)
        sceneIds.value.push(scene.id)
      }
    }
    episodeSelected.value = item.id
  } catch (e) {
    console.error(e)
  } finally {
    hideLoading()
  }
}

// 处理剧集的新增
const handleAddEpisode = () => {
  ElMessage.success('新增成功')
  const len = episodeItems.value.length

  episodeItems.value.push({
    id: generateSimpleId(),
    name: '',
    scenes: [
      {
        id: '',
        name: '',
        role: '',
        roleDes: '',
        sceneDes: '',
        picture: '',
        other: ''
      }
    ]
  })
  // 触发选择当前新增的这一集
  episodeClick(episodeItems.value[len])
}

const logDragStart = event => {
  console.log('开始拖拽:', event)
}

const logDragEnd = async event => {
  console.log('拖拽结束:', event)
  console.log('当前待办:', episodeItems.value)
  try {
    showLoading()
    const idArray = episodeItems.value.map(item => item.id)
    curEpisodeIdx.value = idArray.findIndex(id => id === curEpisode.value.id)
    const params = {
      scriptId: route.query.id,
      episodeIds: idArray
    }
    const { info } = await sortEpisodes(params)
  } catch (e) {
    console.error(e)
  } finally {
    hideLoading()
  }
}
const isDraggableDisabled = ref(false)
const sceneDragStart = event => {
  if (isDraggableDisabled.value) {
    event.preventDefault() // Prevent the drag operation
    return false
  }
}
// 场景拖拽
const sceneDragEnd = async event => {
  if (isDraggableDisabled.value) {
    event.preventDefault() // Prevent the drag operation
    return false
  }
  console.log('拖拽结束:', event)
  try {
    showLoading()
    const idArray = sceneData.value.map(item => {
      for (let i = 0; i < item.length; i++) {
        if (item[i]['key'] === 'id') return item[i]['value']
      }
    })

    const params = {
      episodeId: curEpisode.value.id,
      sceneIds: idArray
    }
    const { info } = await sortScenes(params)
  } catch (e) {
    console.error(e)
  } finally {
    hideLoading()
  }
}

// 向前插入
const addEpisodeItem = async (item, itemIdx) => {
  try {
    showLoading()
    const params = {
      scriptId: route.query.id,
      episodeNum: itemIdx + 1
    }
    const { info } = await createEpisode(params)
    // 根据index插入
    const episodeItem = { ...info }
    episodeItems.value.splice(itemIdx, 0, episodeItem)
    // 选择当前新增的一集
    episodeClick(episodeItems.value[itemIdx])
  } catch (e) {
    console.error(e)
  } finally {
    hideLoading()
  }
}

const deleteEpisodeItem = async (item, itemIdx) => {
  // 只剩一集，不能删除
  if (episodeItems.value.length <= 1) {
    ElMessage.info('至少保留一个集数')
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
    try {
      showLoading()
      const { info } = await deleteEpisode({ id: item.id })
      ElMessage.success('删除成功')
      episodeItems.value.splice(itemIdx, 1)
      // TODO 删除当前选择的集数后，默认选择第一集
      episodeClick(episodeItems.value[0])
    } catch (e) {
      console.error(e)
    } finally {
      hideLoading()
    }
  })
}

const handleDeleteSceneClick = (item, sceneIdx) => {
  // 剩余一个场景不让删
  if (curEpisode.value.scenes.length <= 1) {
    ElMessage.info('请至少保留一个场景')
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
    try {
      showLoading()
      const sceneItem = curEpisode.value.scenes[sceneIdx]
      curEpisode.value.scenes.splice(sceneIdx, 1)
      sceneData.value.splice(sceneIdx, 1)
      const params = { id: { ...sceneItem }.id }
      const { info } = await deleteScene(params)
      ElMessage.success('删除成功')
    } catch (error) {
      console.log(error)
    } finally {
      hideLoading()
    }
  })
}

const saveScene = async (item, sceneIdx) => {
  try {
    // 遍历item,更新sceneItem
    const itemMapping = item.reduce((acc, item, index) => {
      let key = item['key']
      acc[key] = item['value']
      return acc
    }, {})
    await updateScene(itemMapping)
    sceneData.value[sceneIdx] = [...item]
    curEpisode.value.scenes[sceneIdx] = { ...curEpisode.value.scenes[sceneIdx], ...itemMapping }
  } catch (e) {
    console.error(e)
  } finally {
  }
}
const expandAIChat = (context: any) => {
  chatContext.value = { ...context }
  isExpanded.value = true
  aiChatRef.value.expand()
  nextTick(() => {
    if (aiChatRef.value && typeof aiChatRef.value.handleIntelligence === 'function') {
      aiChatRef.value.handleIntelligence()
    }
  })
}

const editScene = (isEdit: boolean) => {
  isDraggableDisabled.value = isEdit
}
const insertContent = ref('')
const handleCollapsed = () => {
  isExpanded.value = false
}
const handleExpanded = () => {
  isExpanded.value = true
}
const handleUse = (record: any) => {
  const content = record.content
  insertContent.value = content
}
const addScene = async sceneIdx => {
  try {
    showLoading()
    const params = { episodeId: episodeSelected.value, sceneNum: sceneIdx + 1 }
    const { info } = await createScene(params)
    episodeClick(curEpisode.value)
  } catch (e) {
    console.error(e)
  } finally {
    hideLoading()
  }
}

const copyScene = async (item, sceneIdx, shotCount) => {
  try {
    showLoading()
    const sceneItem = curEpisode.value.scenes[sceneIdx]
    const params = { ...sceneItem, sceneNum: sceneIdx + 1 }
    const { info } = await createScene(params)
    let copyItem = JSON.parse(JSON.stringify(item))
    copyItem = copyItem.concat([
      {
        label: '镜头数',
        value: shotCount,
        key: 'shotCount'
      },
      {
        label: 'ID',
        value: info.id,
        key: 'id'
      }
    ])
    sceneData.value.splice(sceneIdx, 0, copyItem)
    // 在当前记录之前插0入一条记录，并且选中当前复制的这一集
    curEpisode.value.scenes.splice(sceneIdx, 0, { ...sceneItem, id: info.id })
  } catch (e) {
    console.error(e)
  } finally {
    hideLoading()
  }
}

const isModalVisible = ref(false)
// 立即生成，弹窗选择角色
const handleGenerate = (type, val) => {
  console.log(episodeItems)
  console.log(type)
  console.log(val)
  isModalVisible.value = true
  // router.push({ name: 'DaramIdeaGenerate3' })
}
const download = async () => {
  const link = document.createElement('a')
  link.href = await exportPlot({ id: route.query.id })
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

watch(
  () => route.query.id,
  () => {
    isModalVisible.value = false
  }
)
</script>

<style lang="scss" scoped>
.create-btn {
  min-height: 40px;
  border-radius: 50px;
  background: var(--color-button-background-linear-green1);
}

.script-generate {
  height: 100%;
  padding: 0 20px;
  color: var(--color-text-title);
  position: relative;

  .script-title {
    display: flex;
    align-items: center;
    gap: 30px;
    font-size: 20px;
    .el-icon {
      cursor: pointer;
    }
    .label {
      margin-right: 12px;
    }
    .value {
      color: var(--color-text-primary);
    }
  }
}

.is-expanded {
  width: calc(100% - 500px);
}
.is-collapsed {
  width: 100%;
}

.task-card {
  background: white;
  padding: 15px;
  border-radius: 6px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);

  h4 {
    margin: 0 0 8px 0;
    color: #2c3e50;
  }

  p {
    margin: 0 0 8px 0;
    color: #666;
    font-size: 14px;
  }

  .badge {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 10px;
    font-size: 12px;
    background-color: #e3f2fd;
    color: #1976d2;
  }
}

.episode-container {
  margin-top: 12px;
  margin-bottom: 3px;
  display: flex;
  align-items: center;
  gap: 10px;
  .radio-button {
    height: 40px;
    min-height: 40px;
    background-color: var(--color-button-background-transparent);
    color: var(--color-text-primary);
    &:hover,
    &.active {
      color: var(--color-button-background-linear-green1);
    }
  }
}

.episode-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 0;
  text-align: center;
}

.scene-panel-container {
  height: calc(100% - 100px);
  .header-row {
    display: flex;
    align-items: end;
    justify-content: space-between;
    margin-bottom: 6px;
    > div {
      &:first-child {
        display: flex;
        align-items: center;
      }
    }
    .title {
      margin-right: 10px;
      font-weight: bold;
      display: flex;
      align-items: center;
    }

    .select-box {
      width: 200px;
    }

    .right-btn-box {
      display: flex;
      .export-btn {
        min-width: 90px;
        min-height: 40px !important;
        background: var(--color-button-background-transparent);
        border-radius: 5px;
        color: var(--color-button-background-linear-green1);
        text-align: center;
        cursor: pointer;
      }
    }
  }
  .card-container {
    overflow: auto;
    height: calc(100% - 50px);
  }
}

.drama-idea-generate {
  .content {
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
}
</style>
