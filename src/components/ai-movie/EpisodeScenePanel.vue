<template>
  <div class="episode-scene-panel">
    <div class="script-title">
      <!-- <el-icon @click="goBack()"><ArrowLeftBold /></el-icon> -->
      <div>
        <span class="value">{{ form.title }}</span>
      </div>
      <!-- <div>
        <span class="label">剧本类型</span><span class="value">{{ form.categoryName }}</span>
      </div>
      <div>
        <span class="label">类别</span><span class="value">{{ form.typeName }}</span>
      </div> -->
    </div>
    <!--集数拖拽-->
    <div class="episode-container">
      <!-- <SvgIcon name="common-star" size="38" /> -->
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
    <div class="episode-container scene-container">
      <DragList
        v-if="curEpisode"
        v-model="curEpisode.scenes"
        group="sceneTasks"
        :itemCount="7"
        @drag-end="sceneDragEnd"
        @add-item="addScene"
        @delete-item="handleDeleteSceneClick"
      >
        <template #item="{ item, index }">
          <el-button
            class="btn radio-button"
            :class="{ active: sceneSelected === item?.id }"
            @click="sceneClick(item)"
          >
            <h4>场景{{ index + 1 }}</h4>
          </el-button>
        </template>
      </DragList>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { digitToChinese } from '@/utils/digit-to-chinese'
import DragList from '@/components/common/DragList.vue'
import {
  getEpisodesById,
  createEpisode,
  deleteEpisode,
  sortEpisodes,
  getScenesByEpisode,
  createScene,
  deleteScene,
  sortScenes
} from '@/api/episode'
onMounted(() => {
  getEpisodes()
})
const getEpisodes = async () => {
  try {
    showLoading()
    const { info } = await getEpisodesById({ filmId: route.query.id })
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
const route = useRoute()
watch(
  () => route.query.id,
  val => {
    if (val) {
      getEpisodes()
    }
  }
)
const props = defineProps({
  refreshEpisodeScenes: {
    type: Boolean,
    default: false
  }
})
watch(
  () => props.refreshEpisodeScenes,
  val => {
    if (val) episodeClick(curEpisode.value)
  }
)
function generateSimpleId(length = 8) {
  return Math.random()
    .toString(36)
    .slice(2, 2 + length)
    .padEnd(length, '0')
}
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
const form = ref({
  title: '',
  categoryName: '',
  typeName: ''
})

const loading = ref(false)
const showLoading = () => {
  loading.value = true
}
const hideLoading = () => {
  loading.value = false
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
    const params = {
      filmId: route.query.id,
      episodeIds: idArray
    }
    const { info } = await sortEpisodes(params)
  } catch (e) {
    console.error(e)
  } finally {
    hideLoading()
  }
}

// 场景拖拽
const sceneDragEnd = async event => {
  console.log('拖拽结束:', event)
  try {
    showLoading()
    const idArray = curEpisode.value.scenes.map(item => {
      return item.id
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

const addScene = async (item, itemIdx) => {
  try {
    showLoading()
    const params = { episodeId: episodeSelected.value, sceneNum: itemIdx + 1 }
    const { info } = await createScene(params)
    episodeClick(curEpisode.value)
  } catch (e) {
    console.error(e)
  } finally {
    hideLoading()
  }
}
const handleDeleteSceneClick = (item, sceneIdx) => {
  // 剩余一集不让删除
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
      //默认选择场景1
      sceneClick(curEpisode.value.scenes[0])
    } catch (error) {
      console.log(error)
    } finally {
      hideLoading()
    }
  })
}
const sceneData = ref([])
const sceneIds = ref([])
const curEpisodeIdx = ref(0)
const sceneSelected = ref('scene1')
const shotData = ref([])
const shotIds = ref([])
const curScene = ref(episodeItems.value[0].scenes[0])
const curSceneIndex = ref(0)
const episodeClick = async item => {
  try {
    showLoading()
    sceneData.value.length = 0
    sceneIds.value.length = 0
    curEpisode.value = item
    curEpisodeIdx.value = episodeItems.value.findIndex(episodeItem => episodeItem.id === item.id)
    if (!item?.id) {
      return
    }
    emit('changeEpisode', item.id)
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
            label: '出境角色',
            value: scene['characters'],
            key: 'characters'
          },
          {
            label: '场景描述词',
            value: scene['sceneDesc'],
            key: 'sceneDesc'
          },
          {
            label: '事件',
            value: scene['event'],
            key: 'event'
          },
          {
            label: '动作',
            value: scene['action'],
            key: 'action'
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
      sceneClick(scenes[0])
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
            label: '出境角色',
            value: scene['characters'],
            key: 'characters'
          },
          {
            label: '场景描述词',
            value: scene['sceneDesc'],
            key: 'sceneDesc'
          },
          {
            label: '事件',
            value: scene['event'],
            key: 'event'
          },
          {
            label: '动作',
            value: scene['action'],
            key: 'action'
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
      sceneClick(scenes[0])
    }
    episodeSelected.value = item.id
  } catch (e) {
    console.error(e)
  } finally {
    hideLoading()
  }
}

const emit = defineEmits<{
  (e: 'sceneClick', progress: number): void
  (e: 'changeEpisode', progress: number): void
}>()

const sceneClick = async item => {
  shotData.value.length = 0
  shotIds.value.length = 0
  curScene.value = item
  // 根据场景请求分镜，并且传回父组件
  emit('sceneClick', item.id, item.address)
  sceneSelected.value = item.id
  curSceneIndex.value = curEpisode.value.scenes.findIndex(sceneItem => sceneItem.id === item.id)
}
// 向前插入
const addEpisodeItem = async (item, itemIdx) => {
  try {
    showLoading()
    const params = {
      filmId: route.query.id,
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
  // 剩余一集不让删除
  if (episodeItems.value.length <= 1) {
    ElMessage.info('请至少保留一个集数')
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
      // 如果删除了所有集数，则不执行点击操作
      if (!episodeItems.value.length) {
        return
      }
      episodeClick(episodeItems.value[0])
    } catch (e) {
      console.error(e)
    } finally {
      hideLoading()
    }
  })
}
</script>

<style scoped lang="scss">
.episode-scene-panel {
  .script-title {
    position: absolute;
    top: -50px;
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
      font-size: 18px;
      color: var(--color-text-primary);
    }
  }
  .episode-container {
    padding-bottom: 3px;
    display: flex;
    align-items: center;
    gap: 10px;
    .radio-button {
      height: 40px;
      min-height: 40px;
      width: 108px;
      background-color: var(--color-button-background-transparent);
      color: var(--color-text-primary);
      &:hover,
      &.active {
        color: var(--color-button-background-linear-green1);
      }
    }
  }
  .scene-container {
    padding-top: 3px;
    padding-bottom: 12px;
  }
}
</style>
