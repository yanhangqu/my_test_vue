<template>
  <div class="movie-role-container">
    <!-- 弹窗组件 -->
    <div v-if="isStyleModalOpen" class="style-modal-overlay">
      <div class="style-modal-content">
        <div class="modal-header">
          <span class="modal-title">风格设置</span>
          <button @click="closeStyleModal" class="close-btn">×</button>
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
import { getCategoryEnum } from '@/api/work'
import { useRoute } from 'vue-router'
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
  }
})
const styles = reactive([])
const route = useRoute()
// 获取类别和风格
const loadCategoryAndStyleOptions = async () => {
  if (!props.isStyleModalOpen) return

  try {
    // 获取route参数，如果存在aidrama，则使用aidrama
    let style = 'paint_cartoon_style'
    if (route.path.includes('aidrama')) style = 'paint_cartoon_style'
    if (route.path.includes('aimovie')) style = 'paint_style'
    if (route.path.includes('aianime')) style = 'cartoon_style'
    if (props.curStyleType)
      style = props.curStyleType === 'cartoon' ? 'cartoon_style' : 'paint_style'
    const data = await getCategoryEnum({ type: style })
    const options = []
    const items = data.info
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      options.push({ id: item.id, name: item.dictName, image: item.cover, type: item.typeCode })
    }
    styles.splice(0, styles.length, ...options)
    if (props.showAll) {
      styles.unshift({
        id: 0,
        name: '全部',
        image: ''
      })
    }
  } catch (error) {
    console.error(error)
  }
}

watch(
  () => props.isStyleModalOpen,
  val => {
    if (val) loadCategoryAndStyleOptions()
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

const confirmStyleSelection = () => {
  const selectedStyle = styles.find(s => s.selected)
  if (selectedStyle) {
    // 发送事件给父组件
    emit('style-selected', selectedStyle.id, selectedStyle.name, selectedStyle.type)
  }
  closeStyleModal()
}

// 定义 emit
const emit = defineEmits(['style-selected', 'close-dialog'])
</script>

<style lang="scss" scoped>
$primary-color: var(--color-text-title);
$dark-bg: #08121d;
$border-color: #333;
$hover-color: rgba($primary-color, 0.5);

.movie-role-container {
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

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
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
