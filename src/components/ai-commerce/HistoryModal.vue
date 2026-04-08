<template>
  <div class="history-modal" v-if="isStyleModalOpen">
    <!-- 弹窗组件 -->
    <div class="style-modal-overlay">
      <div class="style-modal-content">
        <div class="modal-header">
          <span class="modal-title">历史记录选择</span>
          <button @click="closeStyleModal" class="close-btn">×</button>
        </div>

        <div class="tabs">
          <el-button
            type="primary"
            size="small"
            class="tab-btn"
            :class="{ 'is-active': tabType === 'create' }"
            @click="changeTabType('create')"
          >
            历史创作
          </el-button>
          <el-button
            size="small"
            class="tab-btn"
            :class="{ 'is-active': tabType === 'upload' }"
            @click="changeTabType('upload')"
          >
            历史上传
          </el-button>
        </div>

        <div class="style-grid">
          <div
            v-for="(style, index) in styles"
            :key="index"
            class="style-card"
            :class="{ selected: style.selected ?? styleId === style.id }"
            @click="selectStyle(index)"
          >
            <img :src="style.image" alt="风格" v-if="style.image" />
            <div v-else class="img-box"></div>
            <div class="style-label">{{ style.name }}</div>
          </div>
        </div>

        <div class="modal-footer">
          <button @click="confirmStyleSelection">确认</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { getHistoryList, getCreateList } from '@/api/ecommerce'
const tabType = ref('upload')

const props = defineProps({
  isStyleModalOpen: {
    type: Boolean,
    default: false
  },
  styleId: {
    type: Number,
    default: 0
  },
  showAll: {
    type: Boolean,
    default: false
  },
  curStyleType: {
    type: String,
    default: ''
  },
  isVideo: {
    type: Boolean,
    default: false
  },
  isMulti: {
    type: Boolean,
    default: false
  },
  typeId: {
    type: Number,
    default: 0
  }
})
const styles = reactive([])
// 获取类别和风格
const loadCategoryAndStyleOptions = async type => {
  if (!props.isStyleModalOpen) return

  try {
    let data = {}
    let items = []
    if (type === 'upload') {
      const params = { sort: 0 }
      if (props.typeId && props.typeId !== '10') {
        params.type = props.typeId
      }
      if (props.typeId === '10') {
        params.type = '5'
      }
      if (props.isMulti) {
        params.type = '6'
      }
      data = await getHistoryList(params)
      items = data.info
    } else if (type === 'create') {
      const params = { sort: 0, page: 1, pageSize: 10000 }
      // AI换装
      if (props.typeId && props.typeId !== '10') {
        params.type = props.typeId
      }
      // 商品图
      if (props.isVideo) {
        params.isSingle = 1
      }
      // 多图
      if (props.isMulti) {
        params.isSingle = 2
      }
      data = await getCreateList(params)
      items = data.info.records
    }
    const options = []
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      options.push({ id: item.id, name: item.title, image: item.url })
    }
    styles.splice(0, styles.length, ...options)
  } catch (error) {
    console.error(error)
  }
}

watch(
  () => props.isStyleModalOpen,
  val => {
    if (val) {
      tabType.value = 'upload'
      loadCategoryAndStyleOptions('upload')
    }
  },
  { immediate: true }
)

const closeStyleModal = () => {
  props.isStyleModalOpen = false
  emit('close-dialog')
}

const selectStyle = index => {
  // 单选逻辑：仅允许一个被选中
  styles.forEach((style, i) => {
    style.selected = i === index
  })
}

const changeTabType = type => {
  tabType.value = type
  loadCategoryAndStyleOptions(type)
}

const confirmStyleSelection = () => {
  const selectedStyle = styles.find(s => s.selected)
  if (selectedStyle) {
    // 发送事件给父组件
    emit('style-selected', selectedStyle.id, selectedStyle.name, selectedStyle.image)
  }
  closeStyleModal()
}

// 定义 emit
const emit = defineEmits(['style-selected', 'close-dialog'])
</script>

<style lang="scss" scoped>
$primary-color: var(--color-text-title);
$dark-bg: #212121;
$border-color: #333;
$hover-color: rgba($primary-color, 0.5);

.history-modal {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.style-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.style-modal-content {
  background: $dark-bg;
  border-radius: 12px;
  width: 80%;
  max-width: 800px;
  padding: 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
}

.tabs {
  background: #333333;
  display: flex;
  align-items: center;
  margin: auto;
  width: 550px;
  border-radius: 10px;
  height: 50px;
  margin-bottom: 12px;
  .tab-btn {
    width: 275px;
    height: 44px;
    opacity: 1;
    border-radius: 10px;
    background: none;
    color: #ffffff;
    &.is-active,
    &:hover {
      background: var(--color-button-background-transparent);
    }
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.modal-title {
  color: $primary-color;
  font-size: 18px;
  font-weight: bold;
}

.close-btn {
  background: none;
  border: none;
  color: white;
  font-size: 24px;
  cursor: pointer;
}

.style-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
  margin-bottom: 20px;
  height: 380px;
  overflow-y: auto;
  padding: 5px 4px;
}

.style-card {
  border: 2px solid $border-color;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  height: 180px;
  display: flex;
  flex-direction: column;

  &:hover {
    transform: scale(1.05);
    border-color: $primary-color;
  }

  &.selected {
    border-color: $primary-color;
    box-shadow: 0 0 10px $hover-color;
  }

  img,
  .img-box {
    width: 100%;
    min-height: 140px;
    object-fit: cover;
    flex: 1;
  }

  .style-label {
    text-align: center;
    padding: 8px;
    font-size: 12px;
    color: white;
    background: #222;
  }
}

.modal-footer {
  text-align: right;
}

.modal-footer button {
  background: var(--color-button-background-linear-green1);
  color: black;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
}
</style>
