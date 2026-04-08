<template>
  <div class="generate-shot-modal">
    <div class="modal-header">
      <h3>选择生成分镜{{ generateType === 'image' ? '图（即首帧图）' : '视频' }}</h3>
      <button @click="$emit('close')" class="close-btn">×</button>
    </div>

    <div class="modal-body">
      <!-- 剧集与场景选择 -->
      <div class="episode-scene-picker">
        <!-- 修改场景列表为显示所有剧集的场景 -->
        <div class="scene-list all-scenes">
          <div v-for="episode in data?.info?.episodes" :key="episode.id" class="episode-group">
            <button :class="{ active: isEpisodeSelected(episode) }" @click="selectEpisode(episode)">
              {{ episode.episodeNumName }}
            </button>
            <div class="scene-groups">
              <div v-for="scene in episode.scenes" :key="scene.id" class="scene-group">
                <button :class="{ active: isSceneSelected(scene) }" @click="selectScene(scene)">
                  {{ scene.sceneNumName }}
                </button>
                <!-- 分镜选择 -->
                <div class="shot-selection">
                  <el-select
                    v-model="selectedShotsMap[scene.id]"
                    multiple
                    placeholder="请选择分镜"
                    @change="value => handleShotChange(scene.id, value)"
                  >
                    <el-option
                      v-for="shot in scene.shots"
                      :key="shot.id"
                      :label="shot.shotNumName"
                      :value="shot.id"
                    />
                  </el-select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-footer">
      <!-- 尺寸与风格选择 -->
      <div class="options-row">
        <div class="option-group">
          <label>尺寸选择</label>
          <select v-model="selectedAspectRatio">
            <option v-for="ratio in data?.info?.aspectRatioList" :value="ratio">
              {{ ratio }}
            </option>
          </select>
        </div>
        <div class="option-group">
          <label>风格选择</label>
          <select v-model="selectedStyle">
            <option v-for="style in data?.info?.styleList" :value="style.id">
              {{ style.dictName }}
            </option>
          </select>
        </div>
      </div>
      <!-- 操作按钮 -->
      <div class="action-buttons">
        <button class="btn-primary" @click="confirmGenerate">
          <div v-if="generateType === 'image'">
            <span v-if="shotLength"
              ><SvgIcon name="aimovie-star" />&nbsp;&nbsp;{{
                shotLength * coin
              }}星币&nbsp;&nbsp;</span
            >生成
          </div>
          <div v-else>
            <span v-if="shotDuration"
              ><SvgIcon name="aimovie-star" />&nbsp;&nbsp;{{
                shotDuration * coin
              }}星币&nbsp;&nbsp;</span
            >生成
          </div>
        </button>
        <button class="btn-secondary" @click="$emit('close')">取消</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import { getCoin } from '@/api/movie'
import { useRoute } from 'vue-router'
const coin = ref(0)
// 接收外部传入的数据
const props = defineProps<{
  data: {
    code: string
    msg: string
    info: {
      id: number
      title: string
      episodes: Array<{
        id: number
        episodeNumName: string
        scenes: Array<{
          id: number
          sceneNumName: string
          shots: Array<{
            id: number
            shotNumName: string
          }>
        }>
      }>
      aspectRatioList: string[]
      styleList: Array<{
        id: number
        dictName: string
      }>
    }
  }
  generateType: 'video'
}>()

watch(
  () => props.generateType,
  async newVal => {
    let type = 2
    if (newVal === 'image') {
      type = 2
    } else {
      const route = useRoute()
      if (route.path.includes('aianime')) {
        type = 11
      } else {
        type = 10
      }
    }
    const { info } = await getCoin({ type: type })
    coin.value = info
  },
  { immediate: true }
)

// 发送事件给父组件
const emit = defineEmits(['close', 'confirm'])

// 默认值
const selectedSceneIds = ref<number[]>([])
const selectedShotsMap = reactive<Record<number, number[]>>({})
const selectedAspectRatio = ref<string>('16:9')
const selectedStyle = ref<number>(0)

// 判断场景是否选中（所有镜头选中时才认为场景选中）
const isSceneSelected = (scene: any) => {
  const selectedShots = selectedShotsMap[scene.id] || []
  return scene.shots.length > 0 && selectedShots.length === scene.shots.length
}

// 判断剧集是否选中（所有场景选中时也认为剧集选中）
const isEpisodeSelected = (episode: any) => {
  return episode.scenes.every((scene: any) => isSceneSelected(scene))
}

// 切换剧集
const selectEpisode = (episode: any) => {
  // 如果当前集数已选中，则取消选中
  if (isEpisodeSelected(episode)) {
    // 取消选中该集数下的所有场景
    const episodeSceneIds = episode.scenes.map((scene: any) => scene.id)
    selectedSceneIds.value = selectedSceneIds.value.filter(id => !episodeSceneIds.includes(id))

    // 清除该集数下所有场景的分镜选择
    episode.scenes.forEach((scene: any) => {
      delete selectedShotsMap[scene.id]
    })
  } else {
    // 选中新的集数
    // 添加该集数下的所有场景（不覆盖已选中的其他集数场景）
    const episodeSceneIds = episode.scenes.map((scene: any) => scene.id)
    const otherSceneIds = selectedSceneIds.value.filter(id => !episodeSceneIds.includes(id))
    selectedSceneIds.value = [...otherSceneIds, ...episodeSceneIds]

    // 自动选择每个场景下的所有分镜
    episode.scenes.forEach((scene: any) => {
      selectedShotsMap[scene.id] = scene.shots.map((shot: any) => shot.id)
    })
  }
}

// 切换场景
const selectScene = (scene: any) => {
  const sceneId = scene.id
  const index = selectedSceneIds.value.indexOf(sceneId)

  if (index === -1) {
    // 选择场景
    selectedSceneIds.value.push(sceneId)
    // 自动选择该场景下的所有分镜
    selectedShotsMap[sceneId] = scene.shots.map((shot: any) => shot.id)
  } else {
    // 取消选择场景
    selectedSceneIds.value.splice(index, 1)
    // 清除该场景的分镜选择
    delete selectedShotsMap[sceneId]
  }
}

// 处理分镜变化
const handleShotChange = (sceneId: number, selectedShots: number[]) => {
  selectedShotsMap[sceneId] = selectedShots

  // 如果场景中的镜头没有全选，则从selectedSceneIds中移除该场景
  const scene = props.data?.info?.episodes.flatMap(e => e.scenes).find(s => s.id === sceneId)

  if (scene) {
    const isFullySelected = selectedShots.length === scene.shots.length
    const isSelected = selectedSceneIds.value.includes(sceneId)

    // 如果场景被选中但镜头未全选，则取消场景选中状态
    if (isSelected && !isFullySelected) {
      const index = selectedSceneIds.value.indexOf(sceneId)
      selectedSceneIds.value.splice(index, 1)
    }
    // 如果场景未被选中但镜头全选，则添加场景选中状态
    else if (!isSelected && isFullySelected) {
      selectedSceneIds.value.push(sceneId)
    }
  }
}
let shotLength = ref(0)
let shotDuration = ref(0)
watch(
  () => selectedShotsMap,
  newVal => {
    let totalDuration = 0
    let totalLength = 0
    for (const key in selectedShotsMap) {
      if (selectedShotsMap.hasOwnProperty(key) && Array.isArray(selectedShotsMap[key])) {
        totalLength += selectedShotsMap[key].length
        const scene = props.data?.info?.episodes
          .flatMap(episode => episode.scenes)
          .find(s => s.id === Number(key))

        if (scene && scene.shots) {
          selectedShotsMap[key].forEach(shotId => {
            const shot = scene.shots.find(s => s.id === shotId)
            if (shot && typeof shot?.duration === 'number') {
              totalDuration += shot?.duration
            }
          })
        }
      }
    }
    shotLength.value = totalLength
    shotDuration.value = totalDuration
  },
  {
    immediate: true,
    deep: true
  }
)
// 确认生成
const confirmGenerate = () => {
  // 构造返回数据，包含所有选中的场景和分镜
  // const result = selectedSceneIds.value.map(sceneId => selectedShotsMap[sceneId] || [])
  let allShotIds = []
  Object.values(selectedShotsMap).forEach(shots => {
    allShotIds = allShotIds.concat(shots)
  })
  emit('confirm', {
    shotIds: allShotIds,
    aspectRatio: selectedAspectRatio.value,
    styleId: selectedStyle.value,
    generateType: props.generateType
  })
}
</script>

<style scoped>
.generate-shot-modal {
  width: 960px;
  height: 640px;
  background: #12141a;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
  color: #fff;
  font-family: sans-serif;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  right: 0;
  bottom: 0;
  z-index: 1000;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid #2d3037;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #ccc;
}

.modal-body {
  padding: 24px 58px;
}

.modal-footer {
  position: fixed;
  bottom: 20px;
  display: flex;
  width: 100%;
  height: 40px;
  align-content: center;
  justify-content: space-between;
  padding: 0 24px;
}

.episode-scene-picker {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.episode-list,
.scene-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  button {
    max-height: 40px;
  }
}

.episode-list button,
.scene-list button {
  padding: 8px 12px;
  background: #1e222c;
  border: 1px solid #3a3f4b;
  border-radius: 4px;
  color: #ccc;
  cursor: pointer;
  transition: all 0.2s;
}

.episode-list button.active,
.scene-list button.active {
  background: var(--color-button-background-linear-green1);
  color: black;
  border-color: var(--color-button-background-transparent);
}

.shot-selection {
  margin-bottom: 20px;
  width: 600px;
}

.dropdown-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #1e222c;
  border: 1px solid #3a3f4b;
  border-radius: 4px;
  cursor: pointer;
  user-select: none;
}

.arrow {
  font-size: 14px;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #12141a;
  border: 1px solid #3a3f4b;
  border-top: none;
  max-height: 300px;
  overflow-y: auto;
  border-radius: 0 0 4px 4px;
  z-index: 1000;
}

.option {
  padding: 10px 12px;
  border-bottom: 1px solid #2d3037;
  cursor: pointer;
  transition: background 0.2s;
}

.option:hover {
  background: #1e222c;
}

.option.selected {
  background: var(--color-button-background-transparent);
  color: #fff;
}

.all-option {
  padding: 10px 12px;
  background: #1e222c;
  border-bottom: 1px solid #2d3037;
  cursor: pointer;
}

.options-row {
  display: flex;
  gap: 20px;
}

.option-group {
  flex: 1;
  display: flex;
  align-items: center;
}

.option-group label {
  font-size: 14px;
  width: 120px;
}

.option-group select {
  width: 100%;
  padding: 8px;
  background: #1e222c;
  border: 1px solid #3a3f4b;
  border-radius: 4px;
  color: #fff;
}

.action-buttons {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  align-items: center;
  color: var(--color-button-background-linear-green1);
}

.btn-primary {
  padding: 10px 20px;
  background: var(--color-button-background-transparent);
  color: var(--color-button-background-linear-green1);
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.btn-secondary {
  padding: 10px 20px;
  background: #2d3037;
  border: 1px solid #3a3f4b;
  border-radius: 4px;
  color: #ccc;
  cursor: pointer;
}
.all-scenes {
  max-height: 470px;
  overflow-y: auto;
}

.episode-group {
  margin-bottom: 16px;
  display: flex;
  gap: 40px;
}

.scene-group {
  display: flex;
  gap: 40px;
}

.episode-header {
  padding: 8px 12px;
  background: #2d3037;
  font-weight: bold;
  border-radius: 4px;
  margin-bottom: 8px;
}
</style>
