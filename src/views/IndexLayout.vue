<template>
  <div class="video-feed-page">
    <!-- 用户没登录时，展示这个 -->
    <div class="resource">
      <img src="@/assets/images/index/header.png" alt="恒星AI" />
      <!-- <div class="main">
        <div class="title-container">
          <div class="title">恒星AI B端产品Starfilm重磅上线</div>
          <div class="title">全球首个影视创作 AI Agent</div>
        </div>
        <el-button class="btn" @click="goToPlot">立即体验</el-button>
      </div> -->
      <div class="video-container"></div>
    </div>
    <!-- 按钮组 -->
    <div class="tab-box">
      <div class="tab">
        <!-- <el-button
          v-for="item in buttonGroup"
          type="primary"
          :plain="activeTab !== item.activeTab"
          @click="handleBtnClick(item)"
          >{{ item.name }}</el-button
        > -->
      </div>
    </div>

    <!-- Tabs 组件 -->
    <el-tabs v-model="activeTab" class="no-header-tabs">
      <el-tab-pane :name="item.activeTab" v-for="item in buttonGroup" :key="item.activeTab">
        <!-- <div class="carousel"></div> -->
        <VideoWaterfall :category-filter="activeTab" v-if="activeTab === item.activeTab" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import VideoWaterfall from '@/components/video/WaterfallLayout.vue'
import { onMounted, ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { getUserInfo } from '@/api/user'
import { useUserStore } from '@/store/user'
import { getPlotEnum } from '@/api/work'
const userStore = useUserStore()
const activeTab = ref('')
const buttonGroup = ref([{ name: '全部', activeTab: '' }])
// 获取剧本类型
const loadOptions = async () => {
  try {
    const data = await getPlotEnum({ type: 2 })
    const options = []
    const items = data.info
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      options.push({ activeTab: item.id, name: item.title })
    }
    buttonGroup.value = [...buttonGroup.value, ...options]
  } catch (error) {
    console.log(error)
  }
}
onMounted(() => {
  const stickyElement = document.querySelector('.tab')
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        const isSticky = entry.intersectionRatio < 1
        stickyElement.classList.toggle('is-sticky', isSticky)
      })
    },
    { threshold: [1] } // 当元素100%可见时触发
  )
  observer.observe(stickyElement)
  if (userStore.userInfo?.userId) getUserInfoMethod()
  // 获取作品类型枚举值
  loadOptions()
})
const router = useRouter()
const goToPlot = () => {
  router.push({ name: 'AIDaramIdea' })
}
const handleBtnClick = item => {
  activeTab.value = item.activeTab
}

// 定义用户信息和统计数据的类型
interface UserInfo {
  avatar: string
  nickName: string
  signature: string
  userId: number
}
interface StatsItem {
  value: string | number
  label: string
}

// 模拟用户信息和统计数据，实际可从接口获取
let userInfo: UserInfo = computed(() => userStore.userInfo)
let stats: StatsItem[] = reactive([
  { value: '', label: '我的粉丝' },
  { value: '', label: '我的关注' },
  { value: '', label: '作品' },
  { value: '', label: '获赞' }
])
const getUserInfoMethod = async () => {
  const data = await getUserInfo()
  userStore.setUserInfo({ ...userStore.userInfo, ...data.info })
  userInfo = { ...data.info }
  stats[0].value = userInfo.fansCount
  stats[1].value = userInfo.followerCount
  stats[2].value = userInfo.workCount
  stats[3].value = userInfo.likeCount
}
</script>

<style scoped lang="scss">
.video-feed-page {
  color: var(--color-text-primary);

  .resource {
    height: 240px;
    width: calc(100% - 40px);
    margin: 0 20px;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-radius: 12px;
    overflow: hidden;

    img {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
      z-index: 0;
    }

    .main {
      position: relative;
      z-index: 1;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      flex: 0 0 auto;
      padding: 28px 36px;

      .title-container {
        .title {
          font-size: 24px;
          font-style: normal;
          font-weight: 600;
          line-height: 32px;
          height: 32px; /* 固定高度，避免 CLS */
          background: var(--color-gradient-button, linear-gradient(148deg, #d3e2f0 0%, #fff 100%));
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: var(--color-text-transparent);
          margin-bottom: 6px;
          overflow: hidden; /* 防止内容溢出 */
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .description {
          color: var(--color-text-1);
          font-size: 16px;
          font-style: normal;
          font-weight: 300;
          line-height: 26px;
        }
      }

      .btn {
        background: var(--color-button-background-linear-green);
      }
    }
  }

  .tab-box {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 6px;
  }

  .tab {
    position: sticky;
    top: -40px;
    z-index: 100;
    width: 100%;

    :deep(.el-button--primary.is-plain) {
      width: 90px;
      height: 40px;
      background: none;
      border: none;
      color: var(--color-text-primary);
    }

    :deep(.el-button) {
      font-size: 20px;
      width: 90px;
      height: 40px;
      background: var(--color-button-background-transparent);
      border: none;

      &:hover {
        background: var(--color-button-background-transparent);
      }
    }

    &.is-sticky {
      background: #2b2f3a;
    }
  }

  :deep(.el-tabs) {
    padding: 0 20px;
  }

  .no-header-tabs :deep(.el-tabs__header) {
    display: none;
  }

  .no-header-tabs :deep(.el-tabs__nav-wrap::after) {
    display: none;
  }

  .carousel {
    height: 236px;
    width: 669.6px;
    background: pink;
    position: absolute;
    top: 0px;
    left: 0px;
    border-radius: 4px;
    overflow: hidden;
    z-index: 20;
  }
}
</style>
