<template>
  <!--集数拖拽-->
  <div class="episode-container">
    <div class="episode">
      <DragList
        v-model="episodeItems"
        group="tasks"
        @drag-start="logDragStart"
        @drag-end="logDragEnd"
        @add-item="addEpisodeItem"
        @delete-item="deleteEpisodeItem"
      >
        <template #item="{ item, index }">
          <div
            class="radio-button"
            :class="{ active: episodeSelected === item.id }"
            @click="episodeClick(item)"
          >
            <h4>第{{ digitToChinese(index + 1) }}集</h4>
          </div>
        </template>
      </DragList>
      <!-- <div class="add-btn"><span>＋</span></div> -->
    </div>
    <div class="scene">
      <DragList
        v-model="curEpisode.scenes"
        group="tasks"
        @drag-start="logDragStart"
        @drag-end="logDragEnd"
      >
        <template #item="{ item, index }">
          <div
            class="radio-button"
            :class="{ active: sceneSelected === item.id }"
            @click="sceneClick(item)"
          >
            <h4>场景{{ index + 1 }}</h4>
          </div>
        </template>
      </DragList>
    </div>
  </div>

  <!--场景卡片-->
  <div class="scene-panel-container">
    <div class="episode-scene-container">
      <!--场景卡片-->
      <div class="card-container">
        <!--标题-->
        <div class="episode-title">
          第1集：
          <el-input v-model="curEpisode.name" class="episode-input" style="color: aqua" />
        </div>
        <ScenePanel
          :scene-data="sceneData[curSceneIndex]"
          :scene-index="curSceneIndex"
          :scene-title-label="'场景' + (curSceneIndex + 1)"
          :key="curSceneIndex"
        />
        <ScenePanel
          :scene-data="curShotData"
          :scene-index="curShotIndex"
          :hide-shot-input="true"
          :scene-title-label="'分镜' + (curShotIndex + 1)"
          :scene-id="shotIds[curShotIndex]"
          :key="curShotIndex"
          @copy="copyShot"
          @delete="deleteShot"
          @save="saveShot"
        />
      </div>
      <!--根据场景分镜卡片-->
      <div class="shot-container" ref="content">
        <div class="handle-btn-box">
          <el-button class="btn generate-shot-btn" @click="generateShot">生成分镜视频</el-button>
          <div class="right-btn-box">
            <el-button class="btn export-btn" @click="generateAllShot">一键生成</el-button>
            <el-button class="btn export-btn">导出</el-button>
          </div>
        </div>
        <div
          class="video-box"
          v-loading="curShot?.loading || loading"
          element-loading-text="生成中..."
          element-loading-background="rgba(43, 47, 58, 0.8)"
        >
          <video
            ref="videoPlayer"
            controls
            autoplay
            :src="curShot?.shotAiVideos[0]?.videoUrl"
            class="video-player"
          ></video>
        </div>
        <div class="handle-btn-box handle-btn-box2">
          <!-- <el-button class="btn generate-shot-btn" @click="downloadImage"
            >下载当前首帧图片</el-button
          > -->
          <el-button class="btn generate-shot-btn" @click="downloadVideo"
            >下载当前分镜视频</el-button
          >
          <el-button class="btn generate-shot-btn">历史记录查看</el-button>
          <el-button class="btn generate-shot-btn" @click="deleteShot">删除分镜</el-button>
        </div>
        <div class="shot-box">
          <div class="scrollable-image-gallery">
            <button class="scroll-button prev" @click="scroll(-1)">❮</button>
            <div class="image-container" ref="imageContainer">
              <div
                v-for="(shot, index) in curScene.shots"
                :key="index"
                class="image-item flex-center"
              >
                <img
                  v-if="shot?.shotAiVideos[0]?.imgUrl"
                  :src="shot?.shotAiVideos[0]?.imgUrl"
                  class="gallery-image"
                  @click="shotClick({}, index)"
                />
                <div
                  v-if="!shot?.shotAiVideos[0]?.imgUrl"
                  class="gallery-image default-image"
                  @click="shotClick({}, index)"
                />
                镜头{{ index + 1 }}
              </div>
              <div class="gallery-image empty-shot" @click="addShot">+空白分镜</div>
            </div>
            <button class="scroll-button next" @click="scroll(1)">❯</button>
          </div>
        </div>
      </div>
    </div>
  </div>
  <StyleInfo v-if="!isHideStyle" />
  <div class="btn-group">
    <div class="star-log">星币消耗明细</div>
    <el-button class="btn generate-btn" @click="handleGenerate">立即合成视频</el-button>
  </div>
  <el-dialog v-model="dialogVisible" title="" width="500" :before-close="handleClose" center>
    <span
      >请逐一检查每个分镜的视频素材是否已达到预期效果，确认无误后再执行合成操作。若存在未完成视频的分镜，系统将自动跳过合成流程。</span
    >
    <template #footer>
      <div class="dialog-footer">
        <el-button class="btn" @click="dialogVisible = false">取消</el-button>
        <el-button class="btn" type="primary" @click="dialogConfirm"> 确认 </el-button>
      </div>
    </template>
  </el-dialog>
  <el-dialog v-model="dialogVisible1" title="" width="500" :before-close="handleClose1" center>
    <span
      >系统会依据您提供的分镜脚本与场景描述信息，自动生成全部镜头对应的视频内容。，是否继续?</span
    >
    <template #footer>
      <div class="dialog-footer">
        <el-button class="btn" @click="dialogVisible1 = false">取消</el-button>
        <el-button class="btn" type="primary" @click="dialogConfirm1"> 确认 </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { ref, reactive, watch, nextTick, onMounted, computed } from 'vue'
import ScenePanel from '@/components/common/ScenePanel.vue'
import DragList from '@/components/common/DragList.vue'
import { ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import {
  combineVideos,
  generateAllShotById,
  getScenesByEpisode,
  getShotsByScene
} from '@/api/plot1'
import { ElMessage } from 'element-plus'
import { generateShotById } from '@/api/plot1'
import StyleInfo from './StyleInfo.vue'
import { ElLoading } from 'element-plus'
import { digitToChinese } from '@/utils/digit-to-chinese'
import { sleep } from '@/utils/common'
import { SLEEP_TIME } from '@/config/constants'
const dialogVisible = ref(false)
const dialogVisible1 = ref(false)
const imageContainer = ref(null)
const scroll = direction => {
  const container = imageContainer.value
  const scrollAmount = 300 // 每次滚动距离（与图片宽度一致）
  container.scrollBy({
    left: direction * scrollAmount,
    behavior: 'smooth' // 平滑滚动
  })
}
function generateSimpleId(length = 8) {
  return Math.random()
    .toString(36)
    .slice(2, 2 + length)
    .padEnd(length, '0')
}
const content = ref(null)
const episodeSelected = ref('')
const props = defineProps({
  episodeItems: {
    type: Array,
    default: () => []
  },
  isHideStyle: {
    type: Boolean,
    default: false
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
      name: '',
      scenes: [
        {
          id: generateSimpleId(),
          name: '',
          role: '',
          roleDes: '',
          sceneDes: '',
          plot: '',
          other: '',
          shots: [
            {
              id: generateSimpleId(),
              name: '',
              view: '',
              angle: '',
              sport: '',
              role: '',
              picture: '',
              dialog: '',
              music: '',
              transition: '',
              duration: '',
              shotAiVideos: []
            }
          ]
        }
      ]
    }
  ]
  if (!props.episodeItems.length) {
    return initEpisodeItems
  } else {
    return JSON.parse(JSON.stringify(props.episodeItems))
  }
})
const curEpisode = ref(episodeItems.value[0])
const sceneData = ref([])
const sceneIds = ref([])
const episodeClick = item => {
  sceneData.value.length = 0
  sceneIds.value.length = 0
  shotData.value.length = 0
  shotIds.value.length = 0
  curEpisode.value = item

  if (props.episodeItems.length) {
    // 根据剧集获取剧集下的场景
    const scenes = [{ name: 'asda' }, { name: '211' }]
    curEpisode.value.scenes = scenes
    getScenesByEpisode({ id: item.id }).then(res => {
      const { code, info, msg } = res
      if (code === 0) {
        const scenes = info.scenes
        curEpisode.value.scenes = scenes
        for (let i = 0; i < scenes.length; i++) {
          let scene = scenes[i]
          let sceneItem = [
            {
              label: '场景',
              value: scene['name'],
              key: 'name'
            },
            {
              label: '出境角色',
              value: scene['role'],
              key: 'role'
            },
            {
              label: '角色描述',
              value: scene['roleDes'],
              key: 'roleDes'
            },
            {
              label: '场景描述词',
              value: scene['sceneDes'],
              key: 'sceneDes'
            },
            {
              label: '事件/内容',
              value: scene['plot'],
              key: 'plot'
            },
            {
              label: '其他',
              value: scene['other'],
              key: 'other'
            }
          ]
          sceneData.value.push(sceneItem)
          sceneIds.value.push(scene.id)
        }
        sceneClick(scenes[0])
      } else {
        ElMessage.error(msg)
      }
    })
  } else {
    const scenes = item.scenes
    for (let i = 0; i < scenes.length; i++) {
      let scene = scenes[i]
      let sceneItem = [
        {
          label: '场景',
          value: scene['name'],
          key: 'name'
        },
        {
          label: '出境角色',
          value: scene['role'],
          key: 'role'
        },
        {
          label: '角色描述',
          value: scene['roleDes'],
          key: 'roleDes'
        },
        {
          label: '场景描述词',
          value: scene['sceneDes'],
          key: 'sceneDes'
        },
        {
          label: '事件/内容',
          value: scene['plot'],
          key: 'plot'
        },
        {
          label: '其他',
          value: scene['other'],
          key: 'other'
        }
      ]
      sceneData.value.push(sceneItem)
      sceneIds.value.push(scene.id)
    }
    sceneClick(item.scenes[0])
  }
  episodeSelected.value = item.id
  // 默认选择第一个场景
}

const curScene = ref(episodeItems.value[0].scenes[0])
const curSceneIndex = ref(0)
const curShot = ref(episodeItems.value[0].scenes[0].shots[0])
const curShotData = ref([])
const curShotIndex = ref(0)
const sceneSelected = ref('scene1')
const shotData = ref([])
const shotIds = ref([])
const sceneClick = item => {
  shotData.value.length = 0
  shotIds.value.length = 0
  curScene.value = item
  // 根据点击的场景组装分镜数据
  if (props.episodeItems.length) {
    getShotsByScene({ id: item.id }).then(res => {
      const { code, info, msg } = res
      if (code === 0) {
        const shots = info.shots
        curScene.value.shots = shots
        for (let i = 0; i < shots.length; i++) {
          let shot = shots[i]
          let shotItem = [
            {
              label: '分镜',
              value: shot['name']
            },
            {
              label: '景别',
              value: shot['view']
            },
            {
              label: '镜头角度',
              value: shot['angle']
            },
            {
              label: '镜头运动',
              value: shot['sport']
            },
            {
              label: '出境角色',
              value: shot['role']
            },
            {
              label: '画面',
              value: shot['picture']
            },
            {
              label: '对白',
              value: shot['dialog']
            },
            {
              label: '音乐/音效',
              value: shot['music']
            },
            {
              label: '转场',
              value: shot['transition']
            }
          ]
          shotData.value.push(shotItem)
          shotIds.value.push(shot.id)
        }
        shotClick(shotData.value[0], 0)
      } else {
        ElMessage.error(msg)
      }
    })
  } else {
    if (item.shots) {
      for (let i = 0; i < item?.shots.length; i++) {
        let shot = item.shots[i]
        let shotItem = [
          {
            label: '分镜',
            value: shot['name']
          },
          {
            label: '景别',
            value: shot['view']
          },
          {
            label: '镜头角度',
            value: shot['angle']
          },
          {
            label: '镜头运动',
            value: shot['sport']
          },
          {
            label: '出境角色',
            value: shot['role']
          },
          {
            label: '画面',
            value: shot['picture']
          },
          {
            label: '对白',
            value: shot['dialog']
          },
          {
            label: '音乐/音效',
            value: shot['music']
          },
          {
            label: '转场',
            value: shot['transition']
          }
        ]
        shotData.value.push(shotItem)
        shotIds.value.push(shot.id)
        shotClick(shotData.value[0], 0)
      }
    }
  }
  sceneSelected.value = item.id
  curSceneIndex.value = curEpisode.value.scenes.findIndex(sceneItem => sceneItem.id === item.id)
}

const shotClick = (item = {}, index = 0) => {
  curShotData.value = shotData.value[index]
  curShotIndex.value = index
  curShot.value = curScene.value.shots[curShotIndex.value]
}

const setLoadingTimeout = (index, imgUrl, videoUrl) => {
  sleep(SLEEP_TIME.GENERATE_SHOT).then(() => {
    curScene.value.shots[index].loading = false
    curScene.value.shots[index].shotAiVideos.push({ imgUrl, videoUrl })
  })
}

const loading = ref(false)
// 一键生成
const generateAllShot = () => {
  dialogVisible1.value = true
}

// 生成分镜视频
const generateShot = () => {
  curShot.value.loading = true
  const params = {
    id: shotIds.value[curShotIndex.value],
    num: 1
  }
  const currentIndex = curShotIndex.value
  generateShotById(params).then(res => {
    const { code, info, msg } = res
    if (code === 0) {
      const { imgUrl, videoUrl } = info || {}
      setLoadingTimeout(currentIndex, imgUrl, videoUrl)
      curShot.value = curScene.value.shots[currentIndex]
    }
  })
}

onMounted(() => {
  episodeClick(curEpisode.value)
})

const logDragStart = event => {
  console.log('开始拖拽:', event)
}

const logDragEnd = event => {
  console.log('拖拽结束:', event)
  console.log('当前待办:', episodeItems.value)
}
// 向前插入
const addEpisodeItem = (item, itemIdx) => {
  // 根据index插入
  const episodeItem = {
    id: generateSimpleId(),
    name: '',
    scenes: [
      {
        id: generateSimpleId(),
        name: '',
        role: '',
        roleDes: '',
        sceneDes: '',
        picture: '',
        other: ''
      }
    ]
  }
  episodeItems.value.splice(itemIdx, 0, episodeItem)
  // 选择当前新增的一集
  episodeClick(episodeItems.value[itemIdx])
}

const deleteEpisodeItem = (item, itemIdx) => {
  episodeItems.value.splice(itemIdx, 1)
  // 删除当前选择的集数后，默认选择第一集
  episodeClick(episodeItems.value[0])
}
const deleteShot = (item, index) => {
  // 弹框确认是否删除
  ElMessageBox.confirm(
    '确定要删除吗？此操作不可撤销！', // 提示内容
    '警告', // 标题
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning' // 显示警告图标
    }
  ).then(() => {
    curScene.value.shots.splice(index, 1)
    shotData.value.splice(index, 1)
  })
}
const saveShot = (item, index) => {
  let shotItem = curScene.value.shots[index]
  // 遍历item,更新sceneItem
  const itemMapping = item.reduce((acc, item, index) => {
    let key = item['key']
    acc[key] = item['value']
    return acc
  }, {})
  shotItem = { ...itemMapping }
}
const copyShot = (item, index) => {
  const shotItem = curScene.value.shots[index]
  // 在当前记录之前插0入一条记录，并且选中当前复制的这一集
  curScene.value.shots.splice(index, 0, shotItem)
  shotData.value.splice(index, 0, JSON.parse(JSON.stringify(item)))
}
// textarea
const form = reactive({
  idea: '',
  dramaName: '',
  des: '',
  person: '',
  dagang: ''
})

const textareas = reactive([
  {
    key: 'idea',
    title: '创意描述',
    description: form.idea,
    rows: 8
  },
  {
    key: 'dramaName',
    title: '剧本名称',
    description: form.dramaName,
    rows: 1,
    showExpandButton: false
  },
  {
    key: 'des',
    title: '剧情简介',
    description: form.des,
    rows: 8
  },
  {
    key: 'person',
    title: '人物小传',
    description: form.person,
    rows: 10
  },
  {
    key: 'dagang',
    title: '分集大纲',
    description: form.dagang,
    rows: 10
  }
])

const emit = defineEmits(['get-drama-name'])
watch(
  () => textareas[1].description,
  newVal => {
    emit('get-drama-name', newVal)
  }
)
// TODO 智能扩写
const handleExpand = () => {}

// 下载大纲
const download = () => {
  let textarea = {}
  textareas.forEach(item => {
    textarea[item.key] = item.description
  })
  console.log(textarea)
}

const router = useRouter()
const dialogConfirm = () => {
  dialogVisible.value = false
  // 开启全屏加载
  const loadingInstance = ElLoading.service({
    lock: true,
    text: '合成中...',
    background: 'rgba(0, 0, 0, 0.7)'
  })

  let ids = []
  episodeItems.value.forEach((episodeItem: any) => {
    ids.push(episodeItem.id)
  })
  const params = { ids: ids }
  combineVideos(params).then(res => {
    const { code } = res
    if (code === 0) {
      sleep(SLEEP_TIME.COMBINE_VIDEO).then(() => {
        // 关闭加载
        loadingInstance.close()
        router.push({ name: 'PlotGenerate3', query: { id: 1 } })
      })
    }
  })
}
const dialogConfirm1 = () => {
  dialogVisible1.value = false
  loading.value = true
  generateAllShotById({}).then(res => {
    const { code } = res
    if (code === 0) {
      // 10s后，更新当前场景所有的图片，重新触发sceneClick;更新当前分镜的视频;
      sleep(SLEEP_TIME.GENERATE_ALL_SHOT).then(() => {
        loading.value = false
        sceneClick(curScene.value)
      })
    }
  })
}
const handleGenerate = () => {
  dialogVisible.value = true
}
</script>

<style lang="scss" scoped>
.scrollable-image-gallery {
  display: flex;
  align-items: center;
  width: 100%;
  overflow: hidden;
  position: relative;

  .image-container {
    display: flex;
    gap: 10px;
    overflow-x: auto;
    scroll-behavior: smooth;
    scrollbar-width: none;
    -ms-overflow-style: none;
    .image-item {
      flex-direction: column;
      color: var(--color-text-primary);
      cursor: pointer;
    }
    &::-webkit-scrollbar {
      display: none;
    }
  }

  .gallery-image {
    width: 174px;
    height: 130px;
    object-fit: cover;
    flex-shrink: 0;
    border-radius: 3px;
    &:hover {
      opacity: 0.8;
    }
  }

  .default-image {
    background-image: url('@/assets/images/plot/default-shot.png');
    &:hover {
      opacity: 0.5;
    }
  }

  .empty-shot {
    width: 174px;
    height: 130px;
    line-height: 130px;
    text-align: center;
    background: var(--color-text-black);
    color: var(--color-text-primary);
    cursor: pointer;
  }

  .scroll-button {
    background: rgba(0, 0, 0, 0.5);
    color: white;
    border: none;
    padding: 10px;
    cursor: pointer;
    border-radius: 50%;
    z-index: 10;

    &.prev {
      left: 10px;
    }

    &.next {
      right: 10px;
    }
  }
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
  margin-top: 20px;
  margin-bottom: 3px;
  margin-right: 30px;
  gap: 10px;
  .episode {
    display: flex;
    gap: 10px;
  }
  .scene {
    display: flex;
    gap: 10px;
    margin-top: 10px;
    margin-bottom: 20px;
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

.episode-title {
  display: flex;
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 25px;
  text-align: center;
  .episode-input {
    width: 400px;
    font-size: 22px;
    :deep(.el-input__inner) {
      color: var(--color-text-title);
    }
  }
}

.scene-panel-container {
  .header-row {
    display: flex;
    align-items: center;
    margin-bottom: 15px;
    .title {
      margin-right: 10px;
      font-weight: bold;
      display: flex;
      align-items: center;
    }

    .select-box {
      width: 200px;
    }
  }
  .episode-scene-container {
    display: flex;
    gap: 20px;
  }
  .card-container {
    overflow: auto;
    max-height: 800px;
    width: 650px;
  }
  .shot-container {
    overflow: auto;
    height: 800px;
    width: 900px;
    .handle-btn-box {
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      .generate-shot-btn {
        min-width: 90px;
        min-height: 40px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 5px;
        text-align: center;
        color: var(--color-text-primary);
        font-size: 14px;
        cursor: pointer;
      }
      .right-btn-box {
        display: flex;
        gap: 20px;
        .export-btn {
          width: 90px;
          min-height: 40px !important;
          background: none;
          border: 1px solid var(--color-text-title);
          border-radius: 5px;
          color: var(--color-text-primary);
          text-align: center;
          cursor: pointer;
        }
      }
    }
    .video-box {
      width: 900px;
      height: 506px;
      padding: 25px;
      background: #181c24;
      border: 1px solid rgba(255, 255, 255, 0.5);
      border-radius: 10px;
      video {
        width: 100%;
        height: 100%;
      }
    }
    .handle-btn-box2 {
      display: flex;
      justify-content: end;
      align-items: center;
      gap: 10px;
      margin: 10px 0;
      .generate-shot-btn {
        padding: 0 10px;
      }
    }
    .shot-box {
      margin-top: 20px;
    }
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
.btn-group {
  margin-top: 20px;
}
</style>
