<!-- src/components/common/AssetManagementModal.vue -->
<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <h2>我的资产管理</h2>
        <button @click="$emit('close')" class="close-btn">×</button>
      </div>

      <!-- Tab Navigation -->
      <div class="tab-nav">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          :class="{ active: activeTab === tab.key }"
          @click="goToTab(tab)"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="filter-bar" v-if="activeTab === 'script'">
        <BaseSelect
          v-model:title="plot.title"
          v-model:modelValue="plot.selectedType"
          :options="plot.options"
          @change="onTypeChange"
        />
        <BaseSelect
          v-model:title="category.title"
          v-model:modelValue="category.selectedType"
          :options="category.options"
          @change="category.selectedType = $event"
        />
      </div>

      <div
        class="style-btn"
        @click="openStyleModal"
        v-if="activeTab === 'film' || activeTab === 'cartoon'"
      >
        {{ selectedStyleName || '风格' }}<SvgIcon name="aimovie-arrow-down" />
      </div>

      <!-- Card Container -->
      <div class="card-container">
        <LoadingOverlay :visible="isLoading" />
        <div
          v-for="(item, index) in filteredItems"
          :key="index"
          class="asset-card"
          @click="goToPage(item, activeTab)"
        >
          <div class="card-header">
            <SvgIcon name="asset-plot" />
            <span class="category-tag" v-if="activeTab === 'script'">{{
              item.categoryTypeName
            }}</span>
            <span class="category-tag" v-if="activeTab === 'film' || activeTab === 'cartoon'">{{
              item.styleName
            }}</span>
            <div class="actions">
              <button class="close-btn" @click.stop="deleteItem(item, activeTab)">×</button>
            </div>
          </div>
          <div class="card-content">
            <div class="inner-content">
              <div class="title-container">
                <h3>{{ item.title }}</h3>
                <div class="timestamp">{{ item.createTime }}</div>
              </div>
              <p class="description" v-if="activeTab === 'script'">{{ item.description }}</p>
              <div class="status-tags" v-if="activeTab === 'script'">
                <span class="tag" v-if="item.hasFilmData">已生成大纲</span>
                <span class="tag" v-if="item.hasSceneData">已生成剧本</span>
              </div>
              <div class="status-tags" v-if="activeTab === 'film' || activeTab === 'cartoon'">
                <span class="tag">{{ item.isGenerateCharacter ? '已' : '未' }}生成角色图</span>
                <span class="tag">{{ item.isGenerateMirror ? '已' : '未' }}处理分镜图</span>
                <span class="tag">{{ item.isGenerateMirrorVideo ? '已' : '未' }}处理镜头视频</span>
              </div>
              <div class="thumb" v-if="activeTab === 'film' || activeTab === 'cartoon'">
                <img :src="item.generateMirrorUrl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <RoleStyle
      @style-selected="handleStyleSelected"
      @closeDialog="handleCloseDialog"
      :curStyleType="activeTab"
      :isStyleModalOpen="isStyleModalOpen"
      :showAll="true"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import SvgIcon from '../SvgIcon.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import { getPlotEnum } from '@/api/work'
import { getAssetList } from '@/api/asset'
import { deletePlot } from '@/api/plot'
import { deleteFilm } from '@/api/movie'
import { ElMessage, ElMessageBox } from 'element-plus'
import LoadingOverlay from '@/components/common/LoadingOverlay.vue'
import RoleStyle from '@/components/ai-movie/RoleStyle.vue'
const isLoading = ref(false)
// 定义类型
interface AssetItem {
  id: number
  categoryTypeName: string
  genre: string
  title: string
  description: string
  createTime: string
  hasSceneData: boolean
  hasFilmData: boolean
  isGenerateCharacter: boolean
  isGenerateMirror: boolean
  isGenerateMirrorVideo: boolean
  isGenerateShot: boolean
  isScriptData: boolean
  generateMirrorUrl: string
}

interface TabOption {
  key: string
  label: string
}

const props = defineProps<{
  visible: boolean
}>()
// 数据定义
const activeTab = ref<string>('script')
const plot = ref({
  title: '类型',
  selectedType: '',
  options: []
})
const category = ref({
  title: '类别',
  selectedType: '',
  options: []
})
const style = ref(0)

const isStyleModalOpen = ref(false)
const selectedStyleName = ref('')
const openStyleModal = () => {
  isStyleModalOpen.value = true
}
const handleCloseDialog = () => {
  isStyleModalOpen.value = false
}
const handleStyleSelected = (id: number, name: string) => {
  style.value = id
  selectedStyleName.value = name
}

const tabs: TabOption[] = [
  { key: 'script', label: 'AI剧本' },
  { key: 'film', label: 'AI影视' },
  { key: 'cartoon', label: 'AI动漫' }
]

const items: AssetItem[] = ref([])

// 计算属性：过滤项
const filteredItems = computed(() => {
  return items.value.filter(item => {
    const matchesCategory =
      plot.value.selectedType === '' || item.categoryId === plot.value.selectedType
    const matchesGenre =
      category.value.selectedType === '' || item.type === category.value.selectedType
    const matchStyle = style.value === 0 || item.style === style.value
    return matchesCategory && matchesGenre && matchStyle
  })
})

// 发射 close 事件
const emit = defineEmits(['close'])

const deleteItem = async (item: AssetItem, type: string) => {
  ElMessageBox.confirm(
    '确定要删除吗？此操作不可撤销！', // 提示内容
    '警告', // 标题
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning' // 显示警告图标
    }
  ).then(async () => {
    if (type === 'script') {
      const { info } = await deletePlot({ id: item.id })
      if (info) ElMessage.success('删除成功')
      getData()
    } else if (type === 'film' || type === 'cartoon') {
      const { info } = await deleteFilm({ id: item.id })
      if (info) ElMessage.success('删除成功')
      getData()
    }
  })
}

// 获取剧本类型
const loadOptions = async () => {
  try {
    const data = await getPlotEnum({ type: 2 })
    const options = []
    const items = data.info
    options.push({ value: '', label: '请选择' })
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      options.push({ value: item.id, label: item.title })
    }
    plot.value.options = options
  } catch (error) {
    console.log(error)
  }
}
const onTypeChange = event => {
  plot.value.selectedType = event
  loadCategoryOptions()
}
// 根据剧本类型获取类别
const loadCategoryOptions = async () => {
  try {
    if (!plot.value.selectedType) {
      category.value.selectedType = ''
      category.value.options = []
      return
    }
    category.value = { title: '类别', selectedType: '', options: [] }
    const data = await getPlotEnum({ type: 2, parentId: plot.value.selectedType })
    const options = []
    const items = data.info
    options.push({ value: '', label: '请选择' })
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      options.push({ value: item.id, label: item.title })
    }
    category.value.options = options
  } catch (error) {
    console.log(error)
  }
}

const getData = async () => {
  isLoading.value = true
  items.value = []
  const { info } = await getAssetList({ sourceType: activeTab.value, pageSize: 10000 })
  items.value = [...info.records]
  isLoading.value = false
}
watch(
  () => props.visible,
  newVal => {
    if (newVal) {
      loadOptions()
    }
  }
)

const router = useRouter()
const goToPage = (item: AssetItem, type: string) => {
  if (type === 'script') {
    if (item.hasSceneData) {
      router.push({ name: 'ScriptGenerate', query: { id: item.id, existed: 1 } })
    } else {
      router.push({ name: 'AIDaramGenerate', query: { id: item.id } })
    }
  } else if (type === 'film') {
    if (item.isScriptData) {
      router.push({
        name: 'AIMovieRole',
        query: {
          id: item.id,
          existed: 1,
          generated: item.isGenerateShot ? 1 : 0,
          from: item.isScriptData ? 'script' : 'movie'
        }
      })
    } else {
      if (item.isGenerateShot) {
        router.push({
          name: 'AIMovieShot',
          query: {
            id: item.id,
            existed: 1,
            generated: item.isGenerateShot ? 1 : 0,
            from: item.isScriptData ? 'script' : 'movie'
          }
        })
      } else {
        router.push({
          name: 'AIMovieScript',
          query: {
            id: item.id,
            existed: 1,
            generated: item.isGenerateShot ? 1 : 0,
            from: item.isScriptData ? 'script' : 'movie'
          }
        })
      }
    }
  } else if (type === 'cartoon') {
    if (item.isScriptData) {
      router.push({
        name: 'AIAnimeRole',
        query: {
          id: item.id,
          existed: 1,
          generated: item.isGenerateShot ? 1 : 0,
          from: item.isScriptData ? 'script' : 'movie'
        }
      })
    } else {
      if (item.isGenerateShot) {
        router.push({
          name: 'AIAnimeShot',
          query: {
            id: item.id,
            existed: 1,
            generated: item.isGenerateShot ? 1 : 0,
            from: item.isScriptData ? 'script' : 'movie'
          }
        })
      } else {
        router.push({
          name: 'AIAnimeScript',
          query: {
            id: item.id,
            existed: 1,
            generated: item.isGenerateShot ? 1 : 0,
            from: item.isScriptData ? 'script' : 'movie'
          }
        })
      }
    }
  }
  emit('close')
}
const goToTab = (tab: TabOption) => {
  activeTab.value = tab.key
  plot.value.selectedType = ''
  category.value.selectedType = ''
  style.value = 0
  selectedStyleName.value = ''
  getData()
}
onMounted(() => {
  if (props.visible) {
    loadOptions()
    getData()
  }
})
</script>

<style lang="scss" scoped>
// 全局变量
$primary-color: #ff6b6b;
$secondary-color: #4ecdc4;
$dark-bg: #08121d;
$card-bg: rgba(255, 255, 255, 0.05);
$text-light: #ccc;
$text-dark: #999;

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: #151617;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1003;
}

.modal-content {
  background: #151617;
  border-radius: 16px;
  width: 100%;
  height: 100%;
  padding: 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  color: white;
  overflow-y: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: $text-light;
}

.close-btn:hover {
  color: white;
}

.tab-nav {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  border-bottom: 1px solid #444;
}

.tab-nav button {
  padding: 8px 16px;
  background: transparent;
  border: none;
  color: $text-light;
  font-size: 14px;
  cursor: pointer;
  border-radius: 8px 8px 0 0;
  transition: all 0.2s ease;
}

.tab-nav button.active {
  font-weight: bold;
  color: var(--color-text-title);
  border-bottom: 1px solid var(--color-text-title);
}

.tab-nav button:hover:not(.active) {
  color: var(--color-text-title);
  border-bottom: 1px solid var(--color-text-title);
}

.filter-bar {
  display: flex;
  justify-content: start;
  gap: 16px;
  width: 600px;
  :deep(.header-row) {
    margin-bottom: 8px;
  }
}

.style-btn {
  width: 120px;
  padding: 0 12px;
  border-radius: 4px;
  height: 36px;
  line-height: 36px;
  text-align: center;
  background: var(--color-button-background-transparent);
  cursor: pointer;
  > svg {
    width: 12px;
    height: 6px;
    margin-top: -2px;
    margin-left: 12px;
    font-size: 14px;
  }
}

select {
  padding: 8px;
  border-radius: 8px;
  border: 1px solid #444;
  background: #222;
  color: white;
  font-size: 14px;
}

.card-container {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  overflow: auto;
  height: calc(100% - 150px);
  padding: 24px;
  position: relative;
}

.asset-card {
  height: 380px;
  background: #1c1c1c;
  border-radius: 12px;
  transition: transform 0.2s ease;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease-out; // 平滑过渡
}

.asset-card:hover {
  transform: translateY(-4px) scale(1.02);
  box-shadow:
    0 12px 30px rgba(74, 222, 255, 0.4),
    // 青色外光
    0 8px 24px rgba(0, 0, 0, 0.3);
  .actions {
    .close-btn {
      opacity: 1;
    }
  }
}

// 波浪边框装饰（参考截图）
.asset-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 20px;
  //background: linear-gradient(135deg, #ff6b6b, #4ecdc4, #4cb7f4, #ee5a24);
  background-size: 400% 400%;
  //animation: wave 3s infinite;
  border-radius: 12px 12px 0 0;
  z-index: -1;
}

@keyframes wave {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.card-header {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  position: relative;
  svg {
    width: 195px;
    height: 69px;
  }
  .category-tag {
    position: absolute;
    top: 0;
    left: 16px;
    font-size: 24px;
    font-weight: bold;
    line-height: 69px;
    color: black;
  }
  .actions {
    position: absolute;
    right: 16px;
    top: 16px;
    .close-btn {
      opacity: 0;
    }
  }
}
.card-content {
  padding: 16px;
  padding-top: 0;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.inner-content {
  flex: 1;
}
.title-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.asset-card h3 {
  margin: 0 0 12px;
  font-size: 20px;
  color: var(--color-text-title);
}

.description {
  color: $text-light;
  font-size: 18px;
  line-height: 1.5;
  margin-bottom: 16px;
  max-height: 140px;
  display: -webkit-box;
  -webkit-line-clamp: 5;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.status-tags {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}
.thumb {
  width: 380px;
  height: 180px;
  margin: auto;
  text-align: center;
  img {
    height: 100%;
    object-fit: cover;
  }
}

.tag {
  padding: 8px 8px;
  font-size: 12px;
  background: var(--color-button-background-transparent);
  color: var(--color-text-title);
}

.timestamp {
  text-align: right;
  font-size: 14px;
  margin-bottom: 16px;
}

.actions {
  display: flex;
  gap: 12px;
  justify-content: end;
}
</style>
