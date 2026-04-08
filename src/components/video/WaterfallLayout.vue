<!-- src/components/WaterfallLayout.vue -->
<template>
  <div class="waterfall-container">
    <!-- 轮播图部分 -->
    <!-- <div class="carousel" :style="{ gridRowEnd: `span 45` }">
      <el-carousel motion-blur>
        <el-carousel-item v-for="item in 4" :key="item">
          <img src="/public/index/1.jpg" class="carousel-img" />
        </el-carousel-item>
      </el-carousel>
    </div> -->

    <!-- 视频列表部分 -->
    <template v-for="(video, index) in videos" :key="video.id">
      <VideoCard :video="video" :index="index" :type="type" @delete="deleteVideo" />
    </template>
    <!-- <RecycleScroller class="scroller" :items="filteredVideos" :item-size="300" key-field="id">
      <template #default="{ item }">
        <VideoCard :video="item" />
      </template>
    </RecycleScroller> -->

    <!-- 空状态 -->
    <div v-if="videos.length === 0 && !loading" class="empty-state">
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
  <!-- 已经到底了的提示 -->
  <div v-if="noMoreData && !loading && videos.length > 0" class="no-more-data">已经到底了</div>
  <div class="back-to-top" @click="scrollToTop()">
    <SvgIcon name="index-top" />
  </div>
  <div class="ai-chat" @click="isAiChatShow = true">
    <img src="@/assets/icons/index/assistance.png" class="ai-chat-icon" />
  </div>
  <!-- AI对话框组件 -->
  <AIChat
    ref="aiChatRef"
    title="恒星小助手"
    placeholder="遇到困难，尝试给恒星AI发送消息吧！"
    :is-expanded="isAiChatShow"
    @collapsed="isAiChatShow = false"
    :context="{ type: 'index', scriptId: '' }"
  />
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, inject, watch } from 'vue'
import { DataService } from '@/services/dataService'
import VideoCard from './VideoCard.vue'
import SkeletonCard from './SkeletonCard.vue'
import { getVideos } from '@/api/index'
import { getFavouriteVideos, getPublishedVideos } from '@/api/user'
import { RecycleScroller } from 'vue3-virtual-scroller'
import 'vue3-virtual-scroller/dist/vue3-virtual-scroller.css'
import SvgIcon from '../SvgIcon.vue'
import AIChat from '@/components/AIChatMin.vue'
const isAiChatShow = ref(false)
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
const skeletonCount = ref(30)
const mainContainerRef = inject('mainContainerRef')
const noMoreData = ref(false) // 新增：标识是否已加载完所有数据
const deleteVideo = (curVideo: any) => {
  videos.value = videos.value.filter(video => video.id !== curVideo.id)
}
const scrollToTop = () => {
  const container = mainContainerRef.value?.$el
  if (container) {
    if (container.scrollTo) {
      container.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
    } else {
      container.scrollTop = 0
    }
  }
}

// 获取项目样式（用于瀑布流布局）
const getItemStyle = index => {
  const column = index % filteredVideos.value.length
  const row = Math.floor(index / filteredVideos.value.length)

  return {
    'grid-column': `${column + 1} / span 1`,
    'grid-row': 'auto / span 1'
  }
}

let page = 1
let isPreloading = false // 标记是否正在预加载

// 方法
const loadVideos = async val => {
  loading.value = true
  noMoreData.value = false // 重置"没有更多数据"状态
  page = 1
  const params = {
    page: page,
    pageSize: 20,
    categoryId: val
  }
  try {
    let res
    if (props.type === 'published') {
      res = await getPublishedVideos(params)
    } else if (props.type === 'favourite') {
      res = await getFavouriteVideos(params)
    } else {
      res = await getVideos(params)
    }
    const { code, info } = res
    if (code === '0') {
      videos.value = [...info.records]
      page++
      if (page > info.pages) {
        noMoreData.value = true
      }
      // 不再自动预加载，等待用户滚动时触发
    }
  } catch (error) {
    console.error('Failed to load videos:', error)
  } finally {
    loading.value = false
  }
}

// 预加载下一页数据
const preloadNextPage = async val => {
  if (isPreloading || noMoreData.value) return

  isPreloading = true
  const params = {
    page: page,
    pageSize: 20,
    categoryId: val
  }

  try {
    let res
    if (props.type === 'published') {
      res = await getPublishedVideos(params)
    } else if (props.type === 'favourite') {
      res = await getFavouriteVideos(params)
    } else {
      res = await getVideos(params)
    }
    const { code, info } = res
    if (code === '0') {
      // 预加载的数据先存起来，不立即显示
      preloadedData.value = info.records
      preloadedPage.value = page
      if (page >= info.pages) {
        noMoreData.value = true
      }
    }
  } catch (error) {
    console.error('Failed to preload videos:', error)
  } finally {
    isPreloading = false
  }
}

const preloadedData = ref([]) // 预加载的数据
const preloadedPage = ref(0) // 预加载的页码

const loadMoreVideos = async val => {
  if (loading.value || noMoreData.value) return // 防止重复加载和已无数据时继续加载

  // 如果有预加载的数据，直接使用（不显示 loading）
  if (preloadedData.value.length > 0 && preloadedPage.value === page) {
    videos.value = [...videos.value, ...preloadedData.value]
    page++
    preloadedData.value = [] // 清空已使用的预加载数据

    // 立即预加载下一页
    if (!noMoreData.value) {
      preloadNextPage(val)
    }
    return // 直接返回，不设置 loading.value = true
  }

  // 如果没有预加载数据，正常加载
  loading.value = true
  const params = {
    page: page,
    pageSize: 20,
    categoryId: val
  }
  try {
    let res
    if (props.type === 'published') {
      res = await getPublishedVideos(params)
    } else if (props.type === 'favourite') {
      res = await getFavouriteVideos(params)
    } else {
      res = await getVideos(params)
    }
    const { code, info } = res
    if (code === '0') {
      if (info.records.length > 0) {
        videos.value = [...videos.value, ...info.records]
        page++
        if (page > info.pages) {
          noMoreData.value = true
        } else {
          // 加载完成后预加载下一页
          preloadNextPage(val)
        }
      } else {
        // 没有更多数据了
        noMoreData.value = true
        console.log('No more videos to load')
      }
    }
  } catch (error) {
    console.error('Failed to load more videos:', error)
  } finally {
    loading.value = false
  }
}

// 滚动处理
const handleScroll = () => {
  // 使用 mainContainerRef 作为滚动容器
  const container = mainContainerRef.value?.$el
  if (!container) return

  const { scrollTop, scrollHeight, clientHeight } = container

  // 计算滚动百分比
  const scrollPercent = scrollTop / (scrollHeight - clientHeight)

  // 滚动超过 30% 且还没预加载时，开始预加载下一页
  if (
    scrollPercent > 0.3 &&
    preloadedData.value.length === 0 &&
    !isPreloading &&
    !noMoreData.value
  ) {
    console.log('触发预加载，滚动百分比:', Math.round(scrollPercent * 100) + '%')
    preloadNextPage(props.categoryFilter)
  }

  // 距离底部 500px 时显示预加载的数据或加载新数据
  const bottomOfPage = scrollTop + clientHeight >= scrollHeight - 500
  if (bottomOfPage && !loading.value) {
    loadMoreVideos(props.categoryFilter)
  }
}

const props = defineProps({
  categoryFilter: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    default: ''
  }
})

watch(
  [() => props.categoryFilter, () => props.type],
  ([newCategoryFilter, newType], [oldCategoryFilter, oldType]) => {
    // Check if either value has changed
    if (newCategoryFilter !== oldCategoryFilter || newType !== oldType) {
      loadVideos(newCategoryFilter)
    }
  },
  {
    immediate: true
  }
)

// 生命周期
onMounted(() => {
  // 确保事件监听器添加到正确的元素上
  if (mainContainerRef.value?.$el) {
    mainContainerRef.value.$el.addEventListener('scroll', handleScroll)
  }
})

onUnmounted(() => {
  // 确保事件监听器被正确移除
  if (mainContainerRef.value?.$el) {
    mainContainerRef.value.$el.removeEventListener('scroll', handleScroll)
  }
})

// 暴露方法给父组件
defineExpose({
  loadVideos
})
</script>

<style lang="scss" scoped>
.waterfall-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  grid-auto-flow: row dense; /* 关键：启用密集填充模式 */
  grid-auto-rows: 1px;
  grid-gap: 4px;
  min-height: 100vh; /* Ensure container has minimum height */
  position: relative;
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

.ai-chat {
  position: fixed;
  top: 450px;
  z-index: 1000;
  right: 30px;
  width: 60px;
  height: 82px;
  img {
    width: 100%;
    height: 100%;
    cursor: pointer;
  }
}
.back-to-top {
  position: fixed;
  bottom: 30px;
  right: 30px;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 10px;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: opacity 0.3s;
  svg {
    height: 50px;
    width: 50px;
  }
}

.back-to-top:hover {
  background: rgba(0, 0, 0, 0.8);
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

.no-more-data {
  text-align: center;
  padding: 20px;
  grid-column: 1 / -1;
  color: rgba(255, 255, 255, 0.5);
  font-size: 14px;
  /* Ensure the element takes space */
  min-height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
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
