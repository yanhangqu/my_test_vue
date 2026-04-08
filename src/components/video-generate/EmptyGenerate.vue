<template>
  <!--尺寸，创意想象力，类别，选择风格-->
  <StyleInfo />
  <div class="btn-group">
    <div class="star-log">星币消耗明细</div>
    <el-button class="btn generate-btn" @click="handleGenerate">创建分镜</el-button>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, nextTick, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { throttle } from 'lodash-es'
import { ElMessage, ElMessageBox } from 'element-plus'
import StyleInfo from './StyleInfo.vue'
import { getScenesByEpisode, getCategoryByVideoType, getStyleByVideoType } from '@/api/plot1'
const inputForm = reactive({
  episode: '',
  scene: '',
  lens: ''
})
// 尺寸
const sizeItems = ref([
  {
    text: '16:9',
    cls: 'size-16-9'
  },
  {
    text: '9:16',
    cls: 'size-9-16'
  },
  {
    text: '4:3',
    cls: 'size-4-3'
  },
  {
    text: '3:4',
    cls: 'size-3-4'
  }
])
// 类别
const buttonOptions = ref([])
const getCategory = () => {
  getCategoryByVideoType({ videoType: 1 }).then(res => {
    const { code, info, msg } = res
    if (code === 0) {
      const transformedData = info.map(item => ({
        value: item.id,
        label: item.name
      }))
      buttonOptions.value = transformedData
      form.category = transformedData[0].value
    } else {
      ElMessage.error(msg)
    }
  })
}

// 风格
const styleItems = ref([])
const getStyle = () => {
  getStyleByVideoType({ videoType: 1 }).then(res => {
    const { code, info, msg } = res
    if (code === 0) {
      styleItems.value = info
    } else {
      ElMessage.error(msg)
    }
  })
}

function generateSimpleId(length = 8) {
  return Math.random()
    .toString(36)
    .slice(2, 2 + length)
    .padEnd(length, '0')
}

const activeSection = ref('')
const content = ref(null)
// 带节流的滚动处理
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
  ]
  if (!props.episodeItems.length) {
    return initEpisodeItems
  } else {
    return JSON.parse(JSON.stringify(props.episodeItems))
  }
})
const curEpisode = ref(episodeItems.value[0])
const curEpisodeIdx = ref(0)
onMounted(() => {
  episodeClick(curEpisode.value)
  getCategory()
  getStyle()
})
const sceneData = ref([])
const sceneIds = ref([])
const episodeClick = item => {
  sceneData.value.length = 0
  sceneIds.value.length = 0
  curEpisode.value = item
  curEpisodeIdx.value = episodeItems.value.findIndex(episodeItem => episodeItem.id === item.id)
  if (props.episodeItems.length) {
    // 根据剧集获取剧集下的场景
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
  }
  episodeSelected.value = item.id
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
        plot: '',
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
        id: '',
        name: '',
        role: '',
        roleDes: '',
        sceneDes: '',
        plot: '',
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

const deleteScene = (item, sceneIdx) => {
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
    curEpisode.value.scenes.splice(sceneIdx, 1)
    sceneData.value.splice(sceneIdx, 1)
  })
}
const saveScene = (item, sceneIdx) => {
  console.log(item)
  let sceneItem = curEpisode.value.scenes[sceneIdx]
  // 遍历item,更新sceneItem
  const itemMapping = item.reduce((acc, item, index) => {
    let key = item['key']
    acc[key] = item['value']
    return acc
  }, {})
  sceneItem = { ...itemMapping }
}
const copyScene = (item, sceneIdx) => {
  const sceneItem = curEpisode.value.scenes[sceneIdx]
  // 在当前记录之前插0入一条记录，并且选中当前复制的这一集
  curEpisode.value.scenes.splice(sceneIdx, 0, sceneItem)
  sceneData.value.splice(sceneIdx, 0, JSON.parse(JSON.stringify(item)))
}
// textarea
const form = reactive({
  size: '16:9',
  imagine: 50,
  category: 'love',
  styleId: ''
})

const emit = defineEmits(['get-drama-name'])
const changeSize = (curSize: string) => {
  form.size = curSize
}
const changeStyle = (id: string) => {
  form.styleId = id
}
const router = useRouter()
// 立即生成，跳转到我有创意-生成最后阶段（查看分镜）
const handleGenerate = () => {
  console.log(episodeItems)
  console.log(form)
  router.push({ name: 'PlotGenerate2', query: { id: 1 } })
}
// TODO 智能扩写
const handleExpand = () => {}
</script>

<style lang="scss" scoped>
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

.empty-generate {
  margin-top: 30px;
  margin-bottom: 3px;
  display: flex;
  align-items: center;
  gap: 10px;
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
  .card-container {
    overflow: auto;
    min-height: 400px;
    max-height: 800px;
    padding-left: 48px;
    .scene-panel {
      border-radius: 5px;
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
.container {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0 !important;
  padding-left: 0px !important;
  .input-container {
    .content-form {
      display: flex;
    }

    :deep(.el-form-item__label) {
      width: auto !important;
      text-align: right;
      white-space: nowrap;
      color: var(--color-text-primary);
    }

    :deep(.el-form-item) {
      display: flex;
      align-items: center;
      margin-right: 40px;
    }

    :deep(.el-form-item__content) {
      flex: 1;
      min-width: 0;
    }

    :deep(.el-input) {
      width: 60px;
    }
  }
  .other-container {
    font-size: 18px;
    .block {
      width: 420px;
      gap: 10px;
      display: flex;
      align-items: center;
      margin-bottom: 30px;
      .label {
        white-space: nowrap;
      }
      .content {
        color: var(--color-text-primary);
      }
      :deep(.radio-button-group) {
        display: flex;
        gap: 10px;
        .radio-button {
          border-radius: 5px;
          width: 120px;
          height: 40px;
          line-height: 40px;
          font-size: 14px;
          &.active,
          &:hover {
            background: var(--color-button-background-linear-tiffanyblue);
          }
        }
      }
    }
    .size-container {
      display: flex;
      justify-content: space-between;
      align-items: end;
      gap: 30px;
      .size-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-direction: column;
        .size {
          border: 1px solid var(--color-button-background-transparent);
          cursor: pointer;
          background: #181c24;
          &:hover,
          &.active {
            border-color: var(--color-text-title);
          }
          &.size-16-9 {
            width: 60px;
            height: 33.75px;
          }
          &.size-9-16 {
            width: 33.75px;
            height: 60px;
          }
          &.size-4-3 {
            width: 60px;
            height: 45px;
          }
          &.size-3-4 {
            width: 45px;
            height: 60px;
          }
        }
        .size-text {
          color: var(--color-text-primary);
        }
      }
    }
  }
}
.style-block {
  display: block;
  align-items: center;
  gap: 10px;
  margin-bottom: 30px;
  padding-left: 48px;
  .label {
    white-space: nowrap;
  }
  .style-box {
    margin-top: 10px;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    .style-item {
      position: relative;
      width: 248px;
      height: 330px;
      background: var(--color-button-background-transparent);
      background-position: center;
      background-size: cover;
      background-repeat: no-repeat;
      border: 2px solid;
      border-color: var(--color-text-transparent);
      border-radius: 5px;
      cursor: pointer;
      p {
        position: absolute;
        bottom: 30px;
        color: var(--color-text-primary);
      }
      &:hover,
      &.active {
        border-color: var(--color-text-title);
        p {
          color: var(--color-text-title);
        }
      }
      .selected-btn {
        position: absolute;
        top: 10px;
        right: 10px;
      }
    }
  }
}
:deep(.el-slider__bar) {
  background: var(--color-text-title);
}
.custom-slider {
  width: 240px;
}
.custom-slider :deep(.el-slider__button) {
  width: 24px;
  height: 24px;
  background-color: rgba(255, 255, 255, 0.2);
  background-image: url('@/assets/images/plot/thumb-icon.png');
  background-size: contain;
  border: none; /* 移除默认边框 */
}
:deep(.radio-button-group) {
  gap: 0;
  .radio-btn {
    width: 120px !important;
    height: 40px !important;
    font-size: 14px !important;
    border-radius: 5px !important;
    &.active,
    &:hover {
      background: var(--color-button-background-linear-mintblue);
    }
  }
}
.btn-group {
  padding-left: 48px !important;
}
</style>
