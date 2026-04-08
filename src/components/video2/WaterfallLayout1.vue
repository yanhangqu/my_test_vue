<template>
  <div class="waterfall-layout">
    <div class="carousel">
      <el-carousel>
        <el-carousel-item v-for="item in 4" :key="item">
          <img src="/public/index/1.jpg" class="carousel-img" />
        </el-carousel-item>
      </el-carousel>
    </div>
    <div
      class="column"
      ref="columnRefs"
      :key="colIdx"
      :style="{ height: `${columnHeights[colIdx]}px` }"
      v-for="(column, colIdx) in columns"
      @scroll.passive="handleColumnScroll(colIdx, $event)"
    >
      <!-- 仅修改此处实现虚拟列表 -->
      <template v-for="(item, itemIdx) in column">
        <div
          v-if="shouldRenderItem(colIdx, itemIdx)"
          class="item"
          :key="itemIdx"
          :ref="el => (itemRefs[`${colIdx}-${itemIdx}`] = el)"
          :style="{ transform: `translateY(${item.translateY}px)` }"
        >
          <video
            :src="item.content.url"
            :poster="item.content.thumbnail"
            preload="auto"
            loop
            muted
            playsinline
            @loadedmetadata.once="handleItemLoaded(colIdx, itemIdx, $event)"
          ></video>
        </div>
      </template>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, nextTick, inject } from 'vue'
import { DataService } from '@/services/dataService'

// 保持原有声明完全不变
const columnHeights = reactive([221, 221, 0, 0, 0])
const startTranslateY = 231
const columns = reactive([[], [], [], [], []])
const itemRefs = ref<Record<string, HTMLElement>>({})
const mainContainerRef = inject('mainContainerRef')

// 新增虚拟列表相关变量（最小化添加）
const columnScrollTops = reactive([0, 0, 0, 0, 0])
const columnClientHeights = reactive([0, 0, 0, 0, 0])
const MAX_VISIBLE_ITEMS = 8 // 每列最多显示8项

// 新增方法：判断是否应该渲染该项
const shouldRenderItem = (colIdx: number, itemIdx: number) => {
  // 总是渲染前8项（确保初始显示）
  if (itemIdx < MAX_VISIBLE_ITEMS) return true

  const scrollTop = columnScrollTops[colIdx] || 0
  const clientHeight = columnClientHeights[colIdx] || 0
  const item = columns[colIdx][itemIdx]

  // 简单判断是否在可视区域附近
  return (
    item.translateY + item.height > scrollTop - 1000 &&
    item.translateY < scrollTop + clientHeight + 1000
  )
}

// 新增方法：处理列滚动
const handleColumnScroll = (colIdx: number, event: UIEvent) => {
  const el = event.target as HTMLElement
  columnScrollTops[colIdx] = el.scrollTop
  columnClientHeights[colIdx] = el.clientHeight
}

// 保持原有方法完全不变
const handleItemLoaded = (colIdx: number, itemIdx: number) => {
  nextTick(() => {
    const itemElement = itemRefs.value[`${colIdx}-${itemIdx}`]
    if (itemElement) {
      const height = itemElement.offsetHeight
      updateWaterfallLayout(colIdx, itemIdx, height)
    }
  })
}

const updateWaterfallLayout = (colIdx: number, itemIdx: number, height: number) => {
  if (itemIdx === 0) {
    columns[colIdx][itemIdx].translateY = colIdx < 2 ? startTranslateY : 0
  } else {
    const prevItem = columns[colIdx][itemIdx - 1]
    columns[colIdx][itemIdx].translateY = prevItem.translateY + prevItem.height + 4
  }
  columns[colIdx][itemIdx].height = height
  const lastItem = columns[colIdx][columns[colIdx].length - 1]
  columnHeights[colIdx] = lastItem.translateY + lastItem.height
}

const getShortestColumn = () => {
  let minHeight = Infinity
  let columnIndex = 0
  columnHeights.forEach((height, index) => {
    if (height < minHeight) {
      minHeight = height
      columnIndex = index
    }
  })
  return columnIndex
}

const loadMoreVideos = async () => {
  alert('in')
  const items = await DataService.generateMockVideos(10)
  items.forEach(item => {
    const colIdx = getShortestColumn()
    const translateY =
      colIdx < 2
        ? columns[colIdx].length > 0
          ? columns[colIdx][columns[colIdx].length - 1].translateY +
            columns[colIdx][columns[colIdx].length - 1].height +
            4
          : startTranslateY
        : columns[colIdx].length > 0
          ? columns[colIdx][columns[colIdx].length - 1].translateY +
            columns[colIdx][columns[colIdx].length - 1].height +
            4
          : 0
    columns[colIdx].push({
      content: item,
      translateY: translateY,
      height: 300
    })
    columnHeights[colIdx] = translateY + 300
  })
}

const handleScroll = () => {
  const scrollY = window.scrollY
  const visibleHeight = window.innerHeight
  const pageHeight = document.documentElement.scrollHeight
  const bottomOfPage = scrollY + visibleHeight >= pageHeight - 200
  if (bottomOfPage) {
    loadMoreVideos()
  }
}

onMounted(async () => {
  mainContainerRef.value?.$el.addEventListener('scroll', handleScroll)
  const items = await DataService.generateMockVideos(200)
  items.forEach(item => {
    const colIdx = getShortestColumn()
    const translateY =
      colIdx < 2
        ? columns[colIdx].length > 0
          ? columns[colIdx][columns[colIdx].length - 1].translateY +
            columns[colIdx][columns[colIdx].length - 1].height +
            4
          : startTranslateY
        : columns[colIdx].length > 0
          ? columns[colIdx][columns[colIdx].length - 1].translateY +
            columns[colIdx][columns[colIdx].length - 1].height +
            4
          : 0
    columns[colIdx].push({
      content: item,
      translateY: translateY,
      height: 300
    })
    columnHeights[colIdx] = translateY + 300
  })
})
</script>

<style lang="scss" scoped>
/* 保持原有样式完全不变 */
.waterfall-layout {
  gap: 4px;
  display: flex;
  will-change: height;
  position: relative;
  .carousel {
    height: 227px;
    position: absolute;
    top: 0px;
    left: 0px;
    border-radius: 4px;
    overflow: hidden;
    z-index: 20;
    width: 644px;
    .carousel-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
  .column {
    flex: 1;
    position: relative;
    overflow-y: auto; /* 改为可滚动 */
    .item {
      position: absolute;
      width: 100%;
      video {
        width: 100%;
        height: auto;
        display: block;
      }
    }
  }
}
</style>
