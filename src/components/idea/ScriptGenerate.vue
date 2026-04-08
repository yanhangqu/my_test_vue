<template>
  <!--集数拖拽-->
  <div class="episode-container">
    <SvgIcon name="common-star" size="38" />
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
    <div class="add-btn" @click="handleAddEpisode"><span>＋</span></div>
  </div>
  <!--标题-->
  <div class="episode-title">
    第{{ digitToChinese(curEpisodeIdx + 1) }}集：
    <el-input v-model="curEpisode.name" style="width: 400px" />
  </div>
  <!--场景卡片-->
  <div class="scene-panel-container">
    <div class="header-row">
      <span class="title" style="margin-right: 100px">
        <SvgIcon name="common-star" size="38" style="margin-right: 10px" />
        剧本描述
      </span>
      <span class="title">搜索</span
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
      </el-select>
    </div>
    <div class="card-container" ref="content">
      <ScenePanel
        v-for="(scene, sceneIdx) in sceneData"
        :scene-data="scene"
        :scene-index="sceneIdx"
        :scene-title-label="'场景' + (sceneIdx + 1)"
        :scene-id="sceneIds[sceneIdx]"
        :key="sceneIds[sceneIdx]"
        @copy="copyScene"
        @delete="deleteScene"
        @save="saveScene"
      />
    </div>
  </div>

  <div class="container">
    <GenerateContentChoose
      @choose-change="onChooseChange"
      :checkboxOptions="checkboxOptions"
      :selectedItems="selectedItems"
      :showBtn="true"
      @generate="handleGenerate"
    />
  </div>
  <div class="btn-group">
    <div class="star-log">星币消耗明细</div>
    <el-button class="btn generate-btn" @click="download()">下载剧本场景</el-button>
    <el-button class="btn generate-btn default-btn" @click="generate()">场景生成视频</el-button>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, watch, nextTick, onMounted } from 'vue'
import ScenePanel from '@/components/common/ScenePanel.vue'
import GenerateContentChoose from '@/components/idea/GenerateContentChoose.vue'
import { useRouter } from 'vue-router'
import DragList from '@/components/common/DragList.vue'
import { throttle } from 'lodash-es'
import { ElMessage, ElMessageBox } from 'element-plus'
import { digitToChinese } from '@/utils/digit-to-chinese'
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
// TODO 请求后端接口
const episodeItems = ref([
  {
    id: generateSimpleId(),
    name: '量子异变',
    scenes: [
      {
        id: generateSimpleId(),
        name: '决战吧！！！1',
        role: '不知道',
        roleDes: '不知道',
        sceneDes: '不知道',
        picture: '不知道',
        other: '不知道'
      },
      {
        id: generateSimpleId(),
        name: '决战吧！！！2',
        role: '不知道',
        roleDes: '不知道',
        sceneDes: '不知道',
        picture: '不知道',
        other: '不知道'
      },
      {
        id: generateSimpleId(),
        name: '决战吧！！！3',
        role: '不知道',
        roleDes: '不知道',
        sceneDes: '不知道',
        picture: '不知道',
        other: '不知道'
      },
      {
        id: generateSimpleId(),
        name: '决战吧！！！4',
        role: '不知道',
        roleDes: '不知道',
        sceneDes: '不知道',
        picture: '不知道',
        other: '不知道'
      }
    ]
  },
  {
    id: generateSimpleId(),
    name: '量子异变2',
    scenes: [
      {
        id: generateSimpleId(),
        name: '22决战吧！！！',
        role: '不知道',
        roleDes: '不知道',
        sceneDes: '不知道',
        picture: '不知道',
        other: '不知道'
      }
    ]
  },
  {
    id: generateSimpleId(),
    name: '量子异变3',
    scenes: [
      {
        id: generateSimpleId(),
        name: '33决战吧！！！',
        role: '不知道',
        roleDes: '不知道',
        sceneDes: '不知道',
        picture: '不知道',
        other: '不知道'
      }
    ]
  }
])

const curEpisode = ref(episodeItems.value[0])
const curEpisodeIdx = ref(0)
onMounted(() => {
  episodeClick(curEpisode.value)
})
const sceneData = ref([])
const sceneIds = ref([])
const episodeClick = item => {
  sceneData.value.length = 0
  sceneIds.value.length = 0
  curEpisode.value = item
  curEpisodeIdx.value = episodeItems.value.findIndex(episodeItem => episodeItem === item)
  for (let i = 0; i < item.scenes.length; i++) {
    let scene = item.scenes[i]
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
        label: '画面',
        value: scene['picture'],
        key: 'picture'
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
// 自定义多选样式
const selectedItems = ['fenjing']
const checkboxOptions = [{ value: 'fenjing', label: '生成分镜' }]
// TODO
const onChooseChange = (type, val) => {
  console.log(type)
  console.log(val)
}
const router = useRouter()
// 立即生成，跳转到我有创意-生成最后阶段（查看分镜）
const handleGenerate = (type, val) => {
  console.log(episodeItems)
  console.log(type)
  console.log(val)
  router.push({ name: 'DaramIdeaGenerate3' })
}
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

const generate = () => {}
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

.episode-container {
  margin-top: 30px;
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
      color: var(--color-text-title);
    }
  }
}

.episode-title {
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 25px;
  text-align: center;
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
    max-height: 800px;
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
