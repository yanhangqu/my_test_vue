<template>
  <div class="plot-generate page-container">
    <div class="main-layout">
        <div class="detail-scroll">
            <div class="detail">
                <!-- 顶部视频卡片区，支持一行四个模块 -->
                <div class="video-card-list">
                <div
                    class="video-card-group"
                    v-for="(item, idx) in videoList"
                    :key="item.id"
                >
                    <div class="video-card-info">
                    <span class="video-title">{{ item.title }}</span>
                    <span class="video-meta">视频 {{ item.resolution }}&nbsp;&nbsp;&nbsp;&nbsp;{{ item.duration }}</span>
                    </div>
                    <div class="video-card-row">
                    <div class="video-card" v-for="(videos, vIdx) in item.video" :key="vIdx">
                        <video
                        class="video-cover"
                        :src="videos.content"
                        muted
                        preload="metadata"
                        @mouseenter="playVideo($event)"
                        @mouseleave="pauseVideo($event)"
                        :poster="videos.cover"
                        ></video>
                    </div>
                    </div>
                    <div class="video-actions">
                    <el-button class="edit-btn" @click="editVideo(item)">
                        <SvgIcon name="aivideo-refresh"></SvgIcon>&nbsp;重新编辑
                    </el-button>
                    <el-button class="delete-btn" @click="deleteVideo(idx)">
                        <SvgIcon name="aivideo-delete" />
                    </el-button>
                    </div>
                </div>
                </div>
            </div>
        </div>
      <div class="drama-idea-container">
        <MovieIdea />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, watch, onMounted } from 'vue'
import MovieIdea from '@/components/ai-video/MovieIdea.vue'



import { ElMessage } from 'element-plus'

// 展开/收起对话
const toggleVideoDelete = () => {

}
let plotInfo = ref({
  name: '',
  episodes: []
})

const videoList = ref([
  {
    video: [
      {content:'https://zzdj888-1334750363.cos.ap-beijing.myqcloud.com/uploads/78919a83df3b4f4e9ae4b71ea0d40d9a.mp4',cover:'public/index/4.jpg'},
      {content:'https://zzdj888-1334750363.cos.ap-beijing.myqcloud.com/uploads/78919a83df3b4f4e9ae4b71ea0d40d9a.mp4',cover:'public/index/4.jpg'},
      {content:'https://zzdj888-1334750363.cos.ap-beijing.myqcloud.com/uploads/78919a83df3b4f4e9ae4b71ea0d40d9a.mp4',cover:'public/index/4.jpg'},
      {content:'https://zzdj888-1334750363.cos.ap-beijing.myqcloud.com/uploads/78919a83df3b4f4e9ae4b71ea0d40d9a.mp4',cover:'public/index/4.jpg'}
    ],
    id: '1',
    title: '自然风光',
    resolution: '16:9 720p',
    duration: '5s'
  },
  {
    video: [
      {content:'http://zzdj888-1334750363.cos.ap-beijing.myqcloud.com/uploads/d864a67cfdc947a9b75090529c14095c.mp4',cover:'public/index/4.jpg'},
      {content:'http://zzdj888-1334750363.cos.ap-beijing.myqcloud.com/uploads/d864a67cfdc947a9b75090529c14095c.mp4',cover:'public/index/4.jpg'},
      {content:'http://zzdj888-1334750363.cos.ap-beijing.myqcloud.com/uploads/d864a67cfdc947a9b75090529c14095c.mp4',cover:'public/index/4.jpg'},
      {content:'http://zzdj888-1334750363.cos.ap-beijing.myqcloud.com/uploads/d864a67cfdc947a9b75090529c14095c.mp4',cover:'public/index/4.jpg'}
    ],
    id: '2',
    title: '自然风光',
    resolution: '16:9 720p',
    duration: '5s'
  }
])
const playVideo = (e: Event) => {
  const video = e.target as HTMLVideoElement
  video.play()
}
const pauseVideo = (e: Event) => {
  const video = e.target as HTMLVideoElement
  video.pause()
  video.currentTime = 0
}

const editVideo = (item) => {
  ElMessage.info('重新编辑功能待开发')
}
const deleteVideo = (idx) => {
  videoList.value.splice(idx, 1)
  ElMessage.success('已删除')
}


const plotFile = ref<UploadUserFile[]>([])
// 表单数据
const formData = reactive({
  file: ''
})
const handleFileChange: UploadProps['onChange'] = uploadFile => {
  plotFile.value = [uploadFile]
  formData.file = uploadFile.name
  const formPayload = new FormData()
  if (plotFile.value.length) {
    formPayload.append('file', plotFile.value[0].raw)
  }
  uploadPlotFile(formPayload).then(res => {
    const { code, info, msg } = res
    if (code === 0) {
      plotInfo.value = info
      ElMessage.success('文件上传成功')
    } else {
      ElMessage.error(msg)
    }
  })
}
</script>
<style lang="scss" scoped>
.plot-generate {
  .main-layout {
    position: relative;
    height: 100vh;
    display: flex;
    flex-direction: column;
  }
  
  .detail-scroll {
    flex: 1 1 auto;
    overflow-y: auto;
    padding-bottom: 220px; // 留出底部空间，避免内容被遮挡
    position: relative;
    z-index: 1; // 确保 detail-scroll 在 drama-idea-container 上方
  }
  
  .drama-idea-container {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 999;
    background: transparent; // 设置背景透明
    padding: 0 20px; // 添加左右内边距
    box-sizing: border-box;
    
    // 使用 clip-path 实现两侧漏出效果
    clip-path: inset(0 -100vw 0 0);
    
    // 或者使用 mask 实现更精确的控制
    /* 
    -webkit-clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
    clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
    */
  }
  
  .nav {
    display: flex;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 45px;
    .left-info {
      display: flex;
      gap: 20px;
      align-items: center;
      :deep(.el-form-item) {
        margin-bottom: 0;
      }
      .upload-btn {
        background: var(--color-button-background-linear-brightpink);
      }
    }
  }
  
  .main-layout {
    .detail {
      font-size: 18px;
      .tab {
        margin-bottom: 20px;
        :deep(.radio-button-group) {
          gap: 0;
          .radio-btn {
            width: 250px;
            height: 50px;
            font-size: 14px;
            border-radius: 0;
            &.active,
            &:hover {
              background: var(--color-button-background-linear-mintblue);
            }
          }
        }
        :deep(.el-button + .el-button) {
          margin-left: 0;
        }
      }
      .name-box {
        span {
          margin-right: 10px;
        }
      }
      .video-card-list {
        display: flex;
        flex-direction: column;
        gap: 40px;
        margin-bottom: 32px;
        justify-content: flex-start;
        position: relative;
      }
      .video-card-group {
        width: 100%;
        padding-left: 40px;
      }
      .video-card-info {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 24px;
        margin-bottom: 12px;
      }
      .video-title {
        font-size: 20px;
        font-weight: 400;
        color: #1aeeeb;
        margin-left: 8px;
        letter-spacing: 0px;
        line-height: 28px;
        flex-shrink: 0;
      }
      .video-meta {
        font-size: 16px;
        color: #fff;
        margin-left: 16px;
        letter-spacing: 0px;
        line-height: 23px;
        flex-shrink: 0;
      }
      .video-card-row {
        display: flex;
        gap: 40px;
        margin-bottom: 0;
        justify-content: flex-start;
        flex-wrap: wrap;
      }
      .video-card {
        width: 350px;
        height: 197px;
        background: #232533;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        box-sizing: border-box;
      }
      .video-cover {
        width: 350px;
        height: 197px;
        object-fit: cover;
        border-radius: 10px;
        background: #181c24;
        box-shadow: 0 2px 12px rgba(0,0,0,0.15);
        cursor: pointer;
        transition: box-shadow 0.2s;
      }
      .video-cover:hover {
        box-shadow: 0 4px 24px rgba(26,238,235,0.3);
      }
      .video-actions {
        display: flex;
        flex-direction: row;
        gap: 12px;
        margin-top: 16px;
        margin-left: 8px;
      }
      .edit-btn {
        background: #232533;
        color: #fff;
        border-radius: 8px;
        border: 1px solid #3a3f5c;
        padding: 8px 18px;
        font-size: 16px;
        display: flex;
        align-items: center;
        gap: 6px;
        box-shadow: none;
        width: 140px;
        height: 48px;
        opacity: 1;
        border-radius: 6px;
        background: rgba(255, 255, 255, 0.1);
      }
      .delete-btn {
        background: #232533;
        color: #fff;
        border-radius: 8px;
        border: 1px solid #3a3f5c;
        padding: 8px 18px;
        font-size: 16px;
        display: flex;
        align-items: center;
        gap: 6px;
        box-shadow: none;
        height: 48px;
        opacity: 1;
        border-radius: 6px;
        background: rgba(255, 255, 255, 0.1);
      }
      .edit-btn:hover, .delete-btn:hover {
        //background: #1aeeeb;
        //color: #232533;
      }
    }
  }
  
  .textarea-container {
    display: flex;
    gap: 12px;
    > div {
      flex: 1;
      :deep(.custom-textarea-selector) {
        .header-row {
          margin: 16px 0;
        }
      }
    }
  }
}
</style>
