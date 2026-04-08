<template>
  <div class="video-feed-page">
    <!-- 用户登录时，显示用户信息 -->
    <div class="resource">
      <video
        src="https://video-cdn.starfilm.ai/header.mp4"
        poster="https://video-cdn.starfilm.ai/header-poster.jpg"
        preload="none"
        autoplay
        muted
        loop
        playsinline
      ></video>
      <div class="user-info-header">
        <div class="content-wrapper">
          <!-- 头像及用户信息 -->
          <div class="avatar-info">
            <el-avatar class="avatar" :src="userInfo?.avatar" />
            <div class="user-desc">
              <div class="user-name">{{ userInfo?.nickName }}</div>
              <div class="user-status">ID:&nbsp;&nbsp;{{ userInfo?.userId }}</div>
              <div class="user-status">{{ userInfo?.signature }}</div>
            </div>
          </div>
          <!-- 数据统计及操作按钮 -->
          <div class="stats-buttons">
            <div class="stats-item" v-for="(item, index) in stats" :key="index">
              <div class="stats-value">{{ item.value }}</div>
              <div class="stats-label">{{ item.label }}</div>
            </div>
          </div>
          <el-button class="operation-btn" type="primary" @click="goToPersonalSettings"
            >编辑资料</el-button
          >
        </div>
      </div>
    </div>
    <div class="tab-box tab-box1">
      <div class="tab">
        <el-button
          v-for="item in tabList"
          type="primary"
          :plain="myActiveTab !== item.activeTab"
          @click="handleMyBtnClick(item)"
          >{{ item.name }}</el-button
        >
      </div>
    </div>
    <!-- 按钮组 -->
    <div class="tab-box">
      <div class="tab">
        <el-button
          v-for="item in buttonGroup"
          type="primary"
          :plain="activeTab !== item.activeTab"
          @click="handleBtnClick(item)"
          >{{ item.name }}</el-button
        >
      </div>
      <el-button class="btn publish-btn" @click="publishVideo">发布作品</el-button>
    </div>

    <!-- Tabs 组件 -->
    <el-tabs v-model="activeTab" class="no-header-tabs">
      <el-tab-pane :name="item.activeTab" v-for="item in buttonGroup" :key="item.activeTab">
        <!-- <div class="carousel"></div> -->
        <VideoWaterfall
          :type="myActiveTab"
          :category-filter="activeTab"
          v-if="activeTab === item.activeTab"
        />
      </el-tab-pane>
    </el-tabs>

    <!-- 发布作品弹窗 -->
    <PublishDialog v-model:visible="publishDialogVisible" @publish="handlePublish" />
  </div>
</template>

<script setup lang="ts">
import VideoWaterfall from '@/components/video/WaterfallLayout.vue'
import PublishDialog from './PublishDialog.vue'
import { onMounted, ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { getUserInfo } from '@/api/user'
import { useUserStore } from '@/store/user'
import { getPlotEnum } from '@/api/work'

const userStore = useUserStore()
const activeTab = ref('')
const myActiveTab = ref('published')
const tabList = ref([
  { name: '我的发布', activeTab: 'published' },
  { name: '我的喜欢', activeTab: 'favourite' }
])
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
  router.push({ name: 'PlotGenerate' })
}
const handleBtnClick = item => {
  activeTab.value = item.activeTab
}
const handleMyBtnClick = item => {
  myActiveTab.value = item.activeTab
  activeTab.value = ''
}
const publishDialogVisible = ref(false)
/**
 * 1.显示弹窗
 */
const publishVideo = () => {
  publishDialogVisible.value = true
}
/**
 * 处理发布作品
 */
const handlePublish = (data: any) => {
  console.log('发布作品数据:', data)
  // 这里可以调用API将作品数据发送到服务器
  // 例如：
  // publishWorkAPI(data)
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

const goToPersonalSettings = () => {
  router.push({
    name: 'PersonalSettings',
    params: {
      userData: JSON.stringify({
        avatar: userInfo.avatar,
        userId: userInfo.userId,
        nickName: userInfo.nickName,
        signature: userInfo.signature
      })
    }
  })
}
</script>

<style scoped lang="scss">
.user-info-header {
  position: relative;
  width: 100%;
  overflow: hidden;
}
.background {
  width: 100%;
  height: 200px; /* 可根据实际需求调整背景图显示高度 */
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
.content-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  padding: 0 20px;
}
.avatar-info {
  display: flex;
  align-items: center;
  margin-right: 80px;
  min-width: 500px;
  .avatar {
    width: 120px;
    height: 120px;
    margin-right: 16px;
  }
  .user-desc {
    .user-name {
      font-size: 20px;
      font-weight: bold;
      margin-bottom: 8px;
    }
    .user-status {
      font-size: 14px;
      margin-bottom: 10px;
    }
  }
}
.stats-buttons {
  display: flex;
  align-items: center;
  gap: 60px;
  .stats-item {
    text-align: center;
    margin-right: 20px;
    .stats-value {
      font-size: 18px;
      font-weight: bold;
      margin-bottom: 4px;
    }
    .stats-label {
      font-size: 14px;
    }
  }
}
.operation-btn {
  margin-left: 20px;
  position: absolute;
  top: 20px;
  right: 20px;
  background: var(--color-button-background-linear-blue);
}
/* 淡入淡出动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.8s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.publish-btn {
  min-height: 48px;
  border-radius: 24px;
  background: var(--color-button-background-linear-blue);
}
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

    video {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      z-index: 0;
    }

    .user-info-header {
      position: relative;
      z-index: 1;
      width: 100%;
    }
    .main {
      position: relative;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      flex: 0 0 auto;
      padding: 28px 36px;
      .title-container {
        .title {
          // font-family: '壹心铠甲黑';
          font-size: 24px;
          font-style: normal;
          font-weight: 600;
          line-height: 32px;
          background: var(--color-gradient-button, linear-gradient(148deg, #d3e2f0 0%, #fff 100%));
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: var(--color-text-transparent);
          margin-bottom: 6px;
        }
        .description {
          color: var(--color-text-1);
          // font-family: PingFang SC;
          font-size: 14px;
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
    padding: 32px 20px 16px 20px;
  }
  .tab-box1 {
    padding: 32px 20px 0 20px;
    margin-bottom: -16px;
    .tab {
      :deep(.el-button) {
        min-width: 120px;
      }
    }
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
  /* 隐藏tabs头部 */
  .no-header-tabs :deep(.el-tabs__header) {
    display: none;
  }

  /* 隐藏底部边框线 */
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
