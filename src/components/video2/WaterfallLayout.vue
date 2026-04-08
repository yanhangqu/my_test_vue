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
    >
      <div
        class="item"
        v-for="(item, itemIdx) in column"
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
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, nextTick, inject } from 'vue'
import { DataService } from '@/services/dataService'

// 初始化数据
const columnHeights = reactive([221, 221, 0, 0, 0]) // 前两列有轮播图占位高度
const startTranslateY = 231 // 前两列起始偏移量
const columns = reactive([[], [], [], [], []])
const itemRefs = ref<Record<string, HTMLElement>>({})
const mainContainerRef = inject('mainContainerRef')
const loading = ref(false)

// 处理视频加载完成
const handleItemLoaded = (colIdx: number, itemIdx: number) => {
  nextTick(() => {
    const itemElement = itemRefs.value[`${colIdx}-${itemIdx}`]
    if (itemElement) {
      const height = itemElement.offsetHeight
      updateWaterfallLayout(colIdx, itemIdx, height)
    }
  })
}

// 更新瀑布流布局
const updateWaterfallLayout = (colIdx: number, itemIdx: number, height: number) => {
  // 计算当前项的位置
  if (itemIdx === 0) {
    columns[colIdx][itemIdx].translateY = colIdx < 2 ? startTranslateY : 0
  } else {
    const prevItem = columns[colIdx][itemIdx - 1]
    columns[colIdx][itemIdx].translateY = prevItem.translateY + prevItem.height + 4
  }

  // 更新当前项高度
  columns[colIdx][itemIdx].height = height

  // 更新列高度
  const lastItem = columns[colIdx][columns[colIdx].length - 1]
  columnHeights[colIdx] = lastItem.translateY + lastItem.height
}

// 获取最短列的索引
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
  loading.value = true
  const items = await DataService.generateMockVideos(10) // 获取更多视频测试
  loading.value = false
  items.forEach(item => {
    // 找到当前最短的列
    const colIdx = getShortestColumn()

    // 计算位置（前两列需要加上偏移量）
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

    // 添加到最短列（先用预估高度，加载完成后会更新实际高度）
    columns[colIdx].push({
      content: item,
      translateY: translateY,
      height: 300 // 预估高度，实际高度会在loadedmetadata事件中更新
    })

    // 立即更新列高度（使用预估高度）
    columnHeights[colIdx] = translateY + 300
  })
}
// 滚动处理
const handleScroll = () => {
  const scrollY = window.scrollY
  const visibleHeight = window.innerHeight
  const pageHeight = document.documentElement.scrollHeight
  const bottomOfPage = scrollY + visibleHeight >= pageHeight - 200

  if (bottomOfPage && !loading.value) {
    loadMoreVideos()
  }
}

onMounted(async () => {
  mainContainerRef.value?.$el.addEventListener('scroll', handleScroll)
  const items = await DataService.generateMockVideos(30) // 获取更多视频测试

  items.forEach(item => {
    // 找到当前最短的列
    const colIdx = getShortestColumn()

    // 计算位置（前两列需要加上偏移量）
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

    // 添加到最短列（先用预估高度，加载完成后会更新实际高度）
    columns[colIdx].push({
      content: item,
      translateY: translateY,
      height: 300 // 预估高度，实际高度会在loadedmetadata事件中更新
    })

    // 立即更新列高度（使用预估高度）
    columnHeights[colIdx] = translateY + 300
  })
})
</script>

<style lang="scss" scoped>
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
    overflow: hidden;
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
