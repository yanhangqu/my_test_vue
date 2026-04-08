<template>
  <div class="virtual-grid" ref="scrollContainer" @scroll="handleScroll">
    <!-- 轮播图部分 -->
    <div class="grid-content" :style="{ height: `${totalHeight}px` }">
      <div class="carousel" :style="{ gridRowEnd: `span 45` }">
        <el-carousel motion-blur>
          <el-carousel-item v-for="item in 4" :key="item">
            <img src="/public/index/1.jpg" class="carousel-img" />
          </el-carousel-item>
        </el-carousel>
      </div>
      <GridItem
        v-for="item in visibleItems"
        :key="item.id"
        :item="item"
        @height-change="updateItemHeight($event, item.id)"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted, inject } from 'vue'
import GridItem from './VideoCard.vue'
import { DataService } from '@/services/dataService'

interface GridItem {
  id: number
  height: number
  title: any
  category: any
  author: any
  views: any
  likes: any
  duration: any
  url: any
  thumbnail: any
  gridSpan: any
}

interface GridItemPosition extends GridItem {
  row: number
  col: number
  top: number
  left: string
}

// 状态管理
const items = ref<GridItem[]>([])
const columns = ref(5)
const estimatedHeight = ref(280)
const scrollTop = ref(0)
const scrollContainer = ref<HTMLElement | null>(null)

// 计算属性
const totalItems = computed(() => items.value.length)

const totalHeight = computed(() => {
  const rows = Math.ceil(totalItems.value / columns.value)
  return rows * estimatedHeight.value + rows * 20
})

const mainContainerRef = inject('mainContainerRef')

// const visibleItems = computed<GridItemPosition[]>(() => {
//   if (totalItems.value === 0) return []

//   const rowHeight = itemHeight.value + 20
//   const startRow = Math.floor(scrollTop.value / rowHeight)
//   const visibleRows =
//     Math.ceil((mainContainerRef.value?.$el.scrollTop?.clientHeight || 0) / rowHeight) + 3
//   const endRow = startRow + visibleRows

//   const startIndex = startRow * columns.value
//   const endIndex = Math.min(endRow * columns.value, totalItems.value)

//   console.log(startIndex)
//   console.log(endIndex)
//   return items.value.slice(startIndex, endIndex).map(item => {
//     const index = items.value.findIndex(i => i.id === item.id)
//     const row = Math.floor(index / columns.value)
//     const col = index % columns.value

//     return {
//       ...item,
//       row,
//       col,
//       top: row * rowHeight,
//       left: 0
//       // left: `${col * 320}px`
//     }
//   })
// })

const loading = ref(false)

// 方法
const handleScroll = () => {
  if (mainContainerRef.value?.$el) {
    scrollTop.value = mainContainerRef.value?.$el.scrollTop
  }
  const scrollY = window.scrollY
  const visibleHeight = window.innerHeight
  const pageHeight = document.documentElement.scrollHeight
  const bottomOfPage = scrollY + visibleHeight >= pageHeight - 200

  if (bottomOfPage && !loading.value) {
    loadMoreVideos()
  }
}

const loadMoreVideos = async () => {
  loading.value = true
  const newVideos = await DataService.generateMockVideos(20)
  items.value = [...items.value, ...newVideos]
  console.log(items.value.length)
  loading.value = false
}

// const resetItems = () => {
//   items.value = generateItems(50)
//   if (scrollContainer.value) {
//     scrollContainer.value.scrollTop = 0
//   }
// }

const itemHeights = ref<Record<number, number>>({}) // 存储每个项目的实际高度
const itemPositions = ref<number[]>([]) // 存储每个项目的顶部位置
const pendingHeightUpdates = ref(new Set<number>()) // 待更新的项目ID

const updateItemHeight = (height: number, id: number) => {
  itemHeights.value[id] = height // 存储实际高度
  pendingHeightUpdates.value.add(id) // 标记需要更新
  requestAnimationFrame(calculateItemPositions) // 安排重新计算位置
}
// 计算所有项目的位置
const calculateItemPositions = () => {
  if (pendingHeightUpdates.value.size === 0) return

  const positions: number[] = [0] // 第一个项目从0开始
  let currentPosition = 0

  // 按行处理
  for (let i = 0; i < items.value.length; i += columns.value) {
    const rowItems = items.value.slice(i, i + columns.value)

    // 取行中最高的项目作为行高
    const rowHeight =
      Math.max(...rowItems.map(item => itemHeights.value[item.id] || estimatedHeight.value)) + 20

    // 为行中的每个项目设置位置
    for (let j = 0; j < rowItems.length; j++) {
      if (j === 0) {
        currentPosition = positions[positions.length - 1] + rowHeight
      }
      positions[i + j + 1] = currentPosition - rowHeight
    }
  }

  itemPositions.value = positions
  pendingHeightUpdates.value.clear()
}

// 计算可见项目范围
const visibleRange = computed(() => {
  if (!scrollContainer.value?.clientHeight || itemPositions.value.length === 0) {
    return { start: 0, end: 0 }
  }

  const startPos = scrollTop.value
  const endPos = startPos + scrollContainer.value.clientHeight

  // 使用二分查找确定可见范围
  const findIndex = (position: number) => {
    let low = 0
    let high = itemPositions.value.length - 1

    while (low <= high) {
      const mid = Math.floor((low + high) / 2)
      if (itemPositions.value[mid] < position) {
        low = mid + 1
      } else {
        high = mid - 1
      }
    }

    return Math.min(high, items.value.length - 1)
  }

  const startIndex = Math.max(0, findIndex(startPos) - 1)
  const endIndex = Math.min(items.value.length - 1, findIndex(endPos) + 1)

  return { start: startIndex, end: endIndex }
})

// 获取可见项目
const visibleItems = computed(() => {
  const { start, end } = visibleRange.value
  console.log(start, end)
  return items.value.slice(start, end + 1).map((item, index) => {
    const globalIndex = start + index
    const row = Math.floor(globalIndex / columns.value)
    const col = globalIndex % columns.value

    return {
      ...item,
      row,
      col,
      top: itemPositions.value[globalIndex] || 0,
      left: `${col * (100 / columns.value)}%`
    }
  })
})
// 初始化
onMounted(async () => {
  const newVideos = await DataService.generateMockVideos(30)
  items.value = [...items.value, ...newVideos]
  mainContainerRef.value?.$el.addEventListener('scroll', handleScroll)
})
// 生命周期

onUnmounted(() => {
  mainContainerRef.value?.$el.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.carousel {
  background: linear-gradient(90deg, #1b1c1f, #17181a);
  grid-column: span 2;
  border-radius: 4px;
  /* 移除固定高度 */
  display: flex;
  flex-direction: column;

  .el-carousel {
    flex: 1;
    display: flex;
    flex-direction: column;

    /* 修复Element UI轮播图高度问题 */
    :deep(.el-carousel__container) {
      height: 100% !important;
    }
  }

  .carousel-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.grid-content {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  grid-auto-flow: row dense; /* 关键：启用密集填充模式 */
  grid-auto-rows: 1px;
  grid-gap: 4px;
}

@media (max-width: 1100px) {
  .grid-content {
    --columns: 3;
  }
}

@media (max-width: 768px) {
  .grid-content {
    --columns: 2;
  }
}

@media (max-width: 480px) {
  .grid-content {
    --columns: 1;
  }

  .virtual-grid {
    padding: 10px;
  }
}
</style>
