<template>
  <div class="video-detail-modal" v-if="visible">
    <div class="modal-content">
      <div class="video-player-container">
        <el-icon @click="closeModal" class="return-btn" size="24"><ArrowLeft /></el-icon>
        <video
          ref="videoPlayer"
          :src="localVideo.urlWmk"
          :poster="localVideo.bgImgWmk"
          controls
          playsinline
          autoplay
          width="100%"
          height="100%"
        ></video>
      </div>

      <div class="video-info-section">
        <div class="user-info">
          <div class="user-avatar">
            <img :src="user.avatar" />
          </div>
          <div class="user-details">
            <h4 class="user-name">{{ user.name }}</h4>
            <div class="user-stats">
              <span>作品 {{ user.worksCount }}</span>
              <span>粉丝 {{ user.followersCount }}</span>
            </div>
          </div>
          <el-button class="btn follow-btn" @click="handleFollowBtnClick">{{
            localVideo?.userAction?.isFollowing ? '已关注' : '关注'
          }}</el-button>
        </div>

        <!-- <div class="video-tags">
          <span class="tag" v-for="tag in localVideo.tags" :key="tag">{{ tag }}</span>
        </div> -->
        <div class="video-description">
          <span class="label">作品名称</span><span>{{ localVideo.title }}</span>
          <span class="label">作品简介</span><span>{{ localVideo.description }}</span>
        </div>
        <div class="interaction-buttons">
          <span>{{ localVideo.createTime }}</span>
          <div>
            <span class="fav-box" @click="handleFavClick()">
              <SvgIcon
                name="index-favourite"
                size="16"
                class="fav-icon"
                v-if="!localVideo?.userAction?.isLiked"
              /><SvgIcon
                name="index-favourited"
                size="16"
                class="fav-icon"
                v-if="localVideo?.userAction?.isLiked"
              />
              {{ localVideo.likeCount }}</span
            >
            <el-popover
              popper-class="popper-more-popover"
              placement="top-start"
              :width="80"
              :teleported="false"
              trigger="hover"
            >
              <template #reference>
                <el-icon class="more-icon"><MoreFilled /></el-icon>
              </template>
              <div class="popper-more-content">
                <div @click="handleDeleteClick">
                  <el-icon><Download /></el-icon>下载
                </div>
                <div @click="handleShareClick">
                  <el-icon><Share /></el-icon>分享
                </div>
                <div @click="openReportDialog">
                  <el-icon><WarnTriangleFilled /></el-icon>举报
                </div>
              </div>
            </el-popover>
          </div>
        </div>
      </div>
    </div>
    <!-- 引入举报弹窗 -->
    <ReportDialog ref="reportDialogRef" @submit="handleReportSubmit" @close="closeReportDialog" />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { getVideoById } from '@/api/index'
import { favourite, follow, download, accuse } from '@/api/user'
import ReportDialog from './ReportDialog.vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/user'
import { useRouter } from 'vue-router'
const userStore = useUserStore()
const router = useRouter()
const props = defineProps({
  video: {
    type: Object,
    required: true
  },
  visible: {
    type: Boolean,
    default: false
  }
})

const emits = defineEmits(['update:visible'])

// Create a local copy of the video object that we can modify
const localVideo = ref({ ...props.video, tags: [] })

const videoPlayer = ref(null)
const isPlaying = ref(false)

const user = ref({
  avatar: props.video?.userInfo?.avatar,
  name: props.video?.userInfo?.nickName,
  worksCount: 0,
  followersCount: 0
})

const closeModal = () => {
  emits('update:visible', false)
}

const videoInfo = ref({})
watch(
  () => props.visible,
  async isVisible => {
    if (isVisible && videoPlayer.value) {
      isPlaying.value = false
    }
    if (isVisible) {
      const { info } = await getVideoById({ id: props.video.id })
      videoInfo.value = { ...info }
      user.value.worksCount = info.userInfo.poolCount
      user.value.followersCount = info.userInfo.followCount
      localVideo.value.tags = [info.typeName, info.categoryName]

      // Update local video with the new data
      localVideo.value = {
        ...localVideo.value,
        ...info
      }
    }
  }
)

watch(
  () => props.video,
  newVideo => {
    localVideo.value = { ...newVideo, tags: [] }
    user.value.avatar = newVideo.userInfo.avatar
    user.value.name = newVideo.userInfo.nickName
  },
  { deep: true }
)

const handleDeleteClick = async () => {
  try {
    const params = {
      sourceId: videoInfo.value.id,
      url: videoInfo.value.url
    }
    const { info } = await download(params)
    const url = info.downloadUrl
    const a = document.createElement('a')
    a.href = url
    document.body.appendChild(a)
    a.click()
    a.remove()
  } catch (error) {
    console.error('下载失败:', error)
  }
}

const handleShareClick = () => {
  navigator.clipboard.writeText(window.location.host + '/video-detail?id=' + props.video.id)
  ElMessage.success('已复制链接，快去分享吧')
}
const reportDialogRef = ref(null)
const openReportDialog = () => {
  reportDialogRef.value.dialogVisible = true
}
const handleReportSubmit = async reportData => {
  try {
    const params = {
      sourceId: videoInfo.value.id,
      sourceType: videoInfo.value.categoryId,
      relationId: videoInfo.value.userInfo.id,
      ...reportData
    }
    const { info } = await accuse(params)
    if (info.success) {
      ElMessage.success('举报提交成功，感谢反馈！')
      // 关闭弹窗
      closeReportDialog()
    }
  } catch (error) {
    console.error('提交举报数据失败:', error)
  }
}

// 处理弹窗关闭
const closeReportDialog = () => {
  reportDialogRef.value.dialogVisible = false
}
const handleFollowBtnClick = async () => {
  try {
    const params = {
      relationId: videoInfo.value.userInfo.id,
      status: localVideo.value.userAction.isFollowing ? 2 : 1
    }
    const { info } = await follow(params)
    localVideo.value.userAction.isFollowing = !localVideo.value.userAction.isFollowing
  } catch (e) {}
}

const handleFavClick = async () => {
  try {
    if (!userStore.token) {
      router.push({ name: 'Login' })
      return
    }
    const params = {
      relationId: videoInfo.value.userInfo.id,
      sourceId: videoInfo.value.id,
      sourceType: videoInfo.value.categoryId,
      favouriteStatus: localVideo.value.userAction.isLiked ? 2 : 1
    }
    const { info } = await favourite(params)
    localVideo.value.likeCount = info.likeCount
    localVideo.value.userAction.isLiked = !localVideo.value.userAction.isLiked
  } catch (error) {
    console.error('Failed to update favorite status:', error)
  }
}
</script>

<style scoped lang="scss">
.video-detail-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10001;
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal-content {
  display: flex;
  position: relative;
  width: 100%;
  height: 100%;
  padding-left: 40px;
  padding-top: 30px;
  background: #1a1a1a;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
}

.video-player-container {
  flex: 1;
  position: relative;
  overflow: hidden;
  .return-btn {
    cursor: pointer;
  }
  video {
    padding: 20px 0;
    height: calc(100% - 40px);
  }
}

.video-info-section {
  width: 350px;
  padding: 24px;
  padding-top: 0;
  overflow-y: auto;
}

.video-header {
  margin-bottom: 24px;
}

.video-title {
  font-size: 2rem;
  color: white;
  margin-bottom: 12px;
  line-height: 1.3;
}

.video-meta {
  display: flex;
  gap: 16px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}
.video-info-section {
  display: flex;
  flex-direction: column;
}
.user-info {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  border-radius: 8px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-details {
  flex: 1;
}

.user-name {
  font-size: 16px;
  color: white;
  margin-bottom: 4px;
}

.user-stats {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.follow-btn {
  background: var(--color-button-background-linear-blue);
  min-height: 40px;
  max-width: 90px;
  border-radius: 20px;
}
.video-tags {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
}
.video-description {
  flex: 1;
  .label {
    color: var(--color-text-title);
  }
  margin-bottom: 10px;
  span {
    display: block;
  }
}
.tag {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  padding: 4px 12px;
  font-size: 14px;
  min-width: 52px;
  height: 30px;
}

.interaction-buttons {
  display: flex;
  gap: 16px;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  > div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    .fav-box {
      margin-right: 16px;
      display: flex;
      align-items: center;
      cursor: pointer;
      .fav-icon {
        margin-right: 6px;
      }
    }
    .more-icon {
      cursor: pointer;
    }
    .popper-more-content {
      > div {
        height: 40px;
        line-height: 40px;
        font-size: 16px;
        cursor: pointer;
        .el-icon {
          margin-right: 12px;
        }
        &:hover {
          background: var(--color-button-background-transparent);
        }
      }
    }
  }
}
:deep(.el-popper).popper-more-popover {
  background: #2d2f32 !important;
  color: var(--color-text-primary);
  .el-popper__arrow {
    display: none;
  }
}
</style>
