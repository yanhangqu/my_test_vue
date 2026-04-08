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
          <el-button
            class="btn radio-button"
            :class="{ active: episodeSelected === item.id }"
            @click="episodeClick(item)"
          >
            <h4>第{{ digitToChinese(index + 1) }}集</h4>
          </el-button>
        </template>
      </DragList>
      <div class="add-btn"><span>＋</span></div>
    </div>
    <div class="scene">
      <DragList
        v-model="curEpisode.scenes"
        group="tasks"
        @drag-start="logDragStart"
        @drag-end="logDragEnd"
      >
        <template #item="{ item, index }">
          <el-button
            class="btn radio-button"
            :class="{ active: sceneSelected === item.id }"
            @click="sceneClick(item)"
          >
            <h4>场景{{ index + 1 }}</h4>
          </el-button>
        </template>
      </DragList>
      <div class="add-btn"><span>＋</span></div>
    </div>
  </div>
  <!--场景卡片-->
  <div class="scene-panel-container">
    <div class="header-row">
      <span class="title" style="margin-right: 100px">
        <SvgIcon name="common-star" size="38" style="margin-right: 10px" />
        剧本描述
      </span>
      <span class="title">分镜选择</span
      ><el-select
        v-model="activeSection"
        @change="handleSelectChange"
        placeholder="请选择"
        style="width: 200px"
      >
        <el-option
          v-for="(scene, sceneIndex) in curScene.shots"
          :key="scene.id"
          :label="`分镜${sceneIndex + 1}`"
          :value="scene.id"
        />
      </el-select>
    </div>
    <div class="episode-scene-container">
      <!--场景卡片-->
      <div class="card-container">
        <ScenePanel
          :scene-data="sceneData[curSceneIndex]"
          :scene-index="curSceneIndex"
          :scene-title-label="'场景' + (curSceneIndex + 1)"
          :key="curSceneIndex"
        />
      </div>
      <!--根据场景分镜卡片-->
      <div class="shot-container" ref="content">
        <ScenePanel
          v-for="(shot, shotIdx) in shotData"
          :scene-data="shot"
          :scene-index="shotIdx"
          :hide-shot-input="true"
          :scene-title-label="'分镜' + (shotIdx + 1)"
          :scene-id="shotIds[shotIdx]"
          :key="shotIdx"
          @copy="copyShot"
          @delete="deleteShot"
          @save="saveShot"
        />
      </div>
    </div>
  </div>
  <div class="btn-group">
    <div class="star-log">星币消耗明细</div>
    <el-button class="btn generate-btn" @click="download()">下载分镜脚本文案</el-button>
    <el-button class="btn default-btn" @click="generate()">分镜脚本生成分镜</el-button>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, watch, nextTick, onMounted } from 'vue'
import ScenePanel from '@/components/common/ScenePanel.vue'
import DragList from '@/components/common/DragList.vue'
import { throttle } from 'lodash-es'
import { ElMessageBox } from 'element-plus'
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

const episodeSelected = ref(1)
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
        other: '不知道',
        shots: [
          {
            id: generateSimpleId(),
            name: '不知道',
            view: '远景镜头',
            angle: '俯视视角',
            sport: '轻微晃动',
            role: '不知道',
            picture: '不知道',
            dialog: '无',
            music: '无',
            transition: '无',
            duration: '5s'
          },
          {
            id: generateSimpleId(),
            name: '不知道',
            view: '远景镜头',
            angle: '俯视视角',
            sport: '轻微晃动',
            role: '不知道',
            picture: '不知道',
            dialog: '无',
            music: '无',
            transition: '无',
            duration: '5s'
          }
        ]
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
        other: '不知道',
        shots: [
          {
            id: generateSimpleId(),
            name: '不知道',
            view: '远景镜头',
            angle: '俯视视角',
            sport: '轻微晃动',
            role: '不知道',
            picture: '不知道',
            dialog: '无',
            music: '无',
            transition: '无',
            duration: '5s'
          }
        ]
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
const sceneData = ref([])
const sceneIds = ref([])
const episodeClick = item => {
  sceneData.value.length = 0
  sceneIds.value.length = 0
  shotData.value.length = 0
  shotIds.value.length = 0
  curEpisode.value = item
  for (let i = 0; i < item.scenes.length; i++) {
    let scene = item.scenes[i]
    let sceneItem = [
      {
        label: '场景',
        value: scene['name']
      },
      {
        label: '出境角色',
        value: scene['role']
      },
      {
        label: '角色描述',
        value: scene['roleDes']
      },
      {
        label: '场景描述词',
        value: scene['sceneDes']
      },
      {
        label: '画面',
        value: scene['picture']
      },
      {
        label: '其他',
        value: scene['other']
      }
    ]
    sceneData.value.push(sceneItem)
    sceneIds.value.push(scene.id)
  }
  episodeSelected.value = item.id
  // 默认选择第一个场景
  sceneClick(item.scenes[0])
}

const curScene = ref(episodeItems.value[0].scenes[0])
const curSceneIndex = ref(0)
const sceneSelected = ref('scene1')
const shotData = ref([])
const shotIds = ref([])
const sceneClick = item => {
  shotData.value.length = 0
  shotIds.value.length = 0
  curScene.value = item
  // 根据点击的场景组装分镜数据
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
    }
  }
  sceneSelected.value = item.id
  curSceneIndex.value = curEpisode.value.scenes.findIndex(sceneItem => sceneItem.id === item.id)
}

onMounted(() => {
  episodeClick(curEpisode.value)
  sceneClick(curScene.value)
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
  gap: 10px;
  .episode {
    display: flex;
    gap: 10px;
  }
  .scene {
    display: flex;
    gap: 10px;
    margin-top: 10px;
    margin-bottom: 26px;
  }
  .radio-button {
    width: 110px;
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
  .episode-scene-container {
    display: flex;
    gap: 20px;
    > div {
      flex: 1;
    }
  }
  .card-container {
    overflow: auto;
    max-height: 800px;
  }
  .shot-container {
    overflow: auto;
    height: 800px;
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
