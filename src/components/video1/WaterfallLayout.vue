<!-- src/components/WaterfallLayout.vue -->
<template>
  <div class="waterfall-container">
    <!-- 轮播图部分 -->
    <div class="carousel" :style="{ gridRowEnd: `span 45` }">
      <el-carousel motion-blur>
        <el-carousel-item v-for="item in 4" :key="item">
          <img src="/public/index/1.jpg" class="carousel-img" />
        </el-carousel-item>
      </el-carousel>
    </div>

    <!-- 视频列表部分 -->
    <template v-for="video in filteredVideos" :key="video.id">
      <VideoCard :video="video" />
    </template>
    <!-- <RecycleScroller class="scroller" :items="filteredVideos" :item-size="300" key-field="id">
      <template #default="{ item }">
        <VideoCard :video="item" />
      </template>
    </RecycleScroller> -->

    <!-- 空状态 -->
    <div v-if="filteredVideos.length === 0 && !loading" class="empty-state">
      <div class="empty-icon">
        <i class="el-icon-video-camera-solid"></i>
      </div>
      <p class="empty-text">没有找到匹配的视频，请尝试其他分类</p>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <SkeletonCard v-for="n in skeletonCount" :key="n" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, inject } from 'vue'
import { DataService } from '@/services/dataService'
import VideoCard from './VideoCard.vue'
import SkeletonCard from './SkeletonCard.vue'
import { RecycleScroller } from 'vue3-virtual-scroller'
import 'vue3-virtual-scroller/dist/vue3-virtual-scroller.css'

const itemHeight = 320 // 根据实际卡片高度调整
const itemSize = 100
// 动态获取项目高度
const getItemSize = (index: number) => {
  return 200
  // return filteredVideos.value[index].height
}
// 数据状态
const videos = ref([])
const loading = ref(false)
const categoryFilter = ref('all')
const skeletonCount = ref(30)
const mainContainerRef = inject('mainContainerRef')

// 获取项目样式（用于瀑布流布局）
const getItemStyle = index => {
  const column = index % filteredVideos.value.length
  const row = Math.floor(index / filteredVideos.value.length)

  return {
    'grid-column': `${column + 1} / span 1`,
    'grid-row': 'auto / span 1'
  }
}

// 计算属性
const filteredVideos = computed(() => {
  return categoryFilter.value === 'all'
    ? videos.value
    : videos.value.filter(v => v.category === categoryFilter.value)
})

// 方法
const loadVideos = async () => {
  loading.value = true
  videos.value = await DataService.generateMockVideos(30)
  loading.value = false
}

const loadMoreVideos = async () => {
  loading.value = true
  const newVideos = await DataService.generateMockVideos(12)
  videos.value = [...videos.value, ...newVideos]
  loading.value = false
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

// 生命周期
onMounted(() => {
  loadVideos()
  mainContainerRef.value?.$el.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  mainContainerRef.value?.$el.removeEventListener('scroll', handleScroll)
})

// 暴露方法给父组件
defineExpose({
  categoryFilter,
  loadVideos
})
</script>

<style lang="scss" scoped>
.waterfall-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  grid-auto-flow: row dense; /* 关键：启用密集填充模式 */
  grid-auto-rows: 1px;
  grid-gap: 4px;
  .scroller {
    grid-column: 1 / -1;
    display: contents; /* 关键：使scroller不破坏网格布局 */
  }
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
}

.empty-state {
  text-align: center;
  padding: 50px 20px;
  grid-column: 1 / -1;
}

.empty-icon {
  font-size: 5rem;
  margin-bottom: 20px;
  color: rgba(255, 255, 255, 0.2);
}

.empty-text {
  font-size: 1.2rem;
  max-width: 500px;
  margin: 0 auto;
}

@media (max-width: 900px) {
  .waterfall-container {
    grid-gap: 20px;
  }
}

@media (max-width: 768px) {
  .waterfall-container {
    grid-template-columns: 1fr;
  }
}
</style>
