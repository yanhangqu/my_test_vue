<template>
  <!--场景卡片-->
  <div class="scene-panel-container">
    <div class="header-row">
      <!-- <span class="title">场景描述</span>
      <el-input
        v-model="sceneAddressLocal"
        @blur="handleSceneAddressBlur"
        placeholder="请输入场景描述"
      /> -->
      <!-- 定位到指定分镜 -->
      <!-- <span class="title">分镜选择</span>
      <el-select
        v-model="activeSection"
        @change="handleSelectChange"
        placeholder="请选择"
        style="width: 200px"
      >
        <el-option
          v-for="(scene, sceneIndex) in shots"
          :key="scene.id"
          :label="`分镜${sceneIndex + 1}`"
          :value="scene.id"
        />
      </el-select> -->
    </div>
    <div class="episode-scene-container">
      <!--根据场景分镜卡片-->
      <div class="shot-container" ref="content">
        <ShotDragList
          v-model="shotData"
          group="shotTasks"
          :disabled="isDraggableDisabled"
          @drag-start="shotDragStart"
          @drag-end="shotDragEnd"
        >
          <template #item="{ item, index }">
            <ScenePanel
              :scene-data="item"
              :shot-item="shotItems[index]"
              :scene-index="index"
              :hide-shot-input="true"
              :scene-title-label="'分镜' + (index + 1)"
              :scene-id="shotIds[index]"
              :key="index"
              :placeContent="insertContent"
              @edit="editScene"
              @update-scene="updateSceneData"
              @copy="copyShot"
              @delete="deleteShot"
              @add="addShot"
              @save="saveShot"
              @expand="expandAIChat"
            />
          </template>
        </ShotDragList>
      </div>
    </div>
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
import { ref, watch, nextTick, onMounted, computed } from 'vue'
import ScenePanel from '@/components/common/ScenePanel.vue'
import ShotDragList from '@/components/common/ShotDragList.vue'
import { getRoleList } from '@/api/movie'
import { getAddressList } from '@/api/address'
import { updateScene } from '@/api/episode'
import { useRoute } from 'vue-router'
import AIChat from '@/components/AIChat.vue'
const isExpanded = ref(false)
const aiChatRef = ref<InstanceType<typeof AIChat> | null>(null)
const chatContext = ref({})
// const activeSection = ref('')
const content = ref(null)
// 带节流的滚动处理
// const handleSelectChange = throttle(async sectionId => {
//   await nextTick()
//   const el = document.getElementById(sectionId)
//   if (el) {
//     const relativeTop = el.getBoundingClientRect().top - content.value.getBoundingClientRect().top
//     const scrollTop = content.value.scrollTop
//     content.value.scrollTo({ top: scrollTop + relativeTop, behavior: 'smooth' })
//   }
// }, 300)

const shotData = ref([])
const shotItems = ref([])
const shotIds = ref([])
const props = defineProps<{
  shots: []
  sceneAddress: string
  sceneId: string
}>()
// const sceneAddressLocal = ref(props.sceneAddress)
// watch(
//   () => props.sceneAddress,
//   newVal => {
//     sceneAddressLocal.value = newVal
//   }
// )

// const sceneId = computed(() => props.sceneId)
// const handleSceneAddressBlur = () => {
//   updateScene({ id: sceneId.value, address: sceneAddressLocal.value })
// }
const emit = defineEmits([
  'edit',
  'sort',
  'delete',
  'copy',
  'save',
  'add',
  'update-scene',
  'expand'
])
const route = useRoute()
let characterList = ref([])
let addressList = ref([])
let directionList = ref([
  {
    label: '东',
    value: '1'
  },
  {
    label: '南',
    value: '2'
  },
  {
    label: '西',
    value: '3'
  },
  {
    label: '北',
    value: '4'
  }
])
let durationList = ref([
  {
    label: '4秒',
    value: 4
  },
  {
    label: '8秒',
    value: 8
  },
  {
    label: '12秒',
    value: 12
  }
])
onMounted(() => {
  getRoleList({ id: route.query.id }).then(res => {
    // 获取角色列表
    characterList.value = res.info.map(item => ({
      label: item.name,
      value: item.id
    }))
  })
  getAddressList({ filmId: route.query.id }).then(res => {
    // 获取角色列表
    addressList.value = res.info.map(item => ({
      label: item.name,
      value: item.id
    }))
  })
})
watch(
  () => props.shots,
  shots => {
    if (shots) {
      shotData.value = []
      shotItems.value = []
      shotIds.value = []
      for (let i = 0; i < shots.length; i++) {
        let shot = shots[i]
        const chracterIds = shot['characterId']
          ? shot['characterId']?.split(',').map(id => Number(id))
          : []
        let shotItem = [
          {
            label: '分镜',
            value: shot['shotName'],
            key: 'shotName'
          },
          {
            label: '角色',
            value: chracterIds,
            key: 'characterId',
            valueName: shot['characterName'],
            options: characterList.value
          },
          {
            label: '地点',
            value: shot['addressId'],
            key: 'addressId',
            valueName: shot['addressName'],
            options: addressList.value
          },
          {
            label: '方位',
            value: shot['primaryViewZone'],
            key: 'primaryViewZone',
            valueName: directionList.value.find(d => d.value == shot['primaryViewZone'])?.label,
            options: directionList.value
          },
          {
            label: '时长',
            value: shot['duration'],
            key: 'duration',
            valueName: shot['duration'],
            options: durationList.value
          },
          {
            label: '',
            value: shot['imageKeywords'],
            key: 'imageKeywords'
          },
          {
            label: '镜头大纲',
            value: shot['action'],
            key: 'action'
          },
          {
            label: 'ID',
            value: shot['id'],
            key: 'id'
          }
        ]
        shotData.value.push(shotItem)
        shotItems.value.push(shot)
        shotIds.value.push(shot.id)
      }
    }
  },
  {
    deep: true
  }
)

const updateSceneData = (shotInfo, shotId) => {
  emit('update-scene', shotInfo, shotId)
}

const addShot = index => {
  emit('add', index)
}
const deleteShot = (item, index) => {
  emit('delete', props.shots[index].id)
}
const saveShot = (item, index) => {
  emit('save', item, index)
}
const copyShot = (item, index) => {
  emit('copy', props.shots[index].id)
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
  emit('expand', false)
}
const handleExpanded = () => {
  isExpanded.value = true
  emit('expand', true)
}
const handleUse = (record: any) => {
  const content = record.content
  insertContent.value = content
}
const isDraggableDisabled = ref(false)
// 场景拖拽
const shotDragEnd = async event => {
  console.log('拖拽结束:', event)
  console.log(shotData.value)
  const idArray = shotData.value.map(item => {
    for (let i = 0; i < item.length; i++) {
      if (item[i]['key'] === 'id') return item[i]['value']
    }
  })
  const reorderedShotItems = idArray
    .map(id => {
      return shotItems.value.find(item => item.id == id)
    })
    .filter(item => item !== undefined)
  shotItems.value = reorderedShotItems
  if (event.newIndex === event.oldIndex) return
  emit('sort', idArray)
}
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

.shot-generate {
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
  height: 100%;
  .header-row {
    display: flex;
    align-items: center;
    width: 600px;
    .title {
      width: 100px;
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
    height: 100%;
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
    height: calc(100% - 170px);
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
