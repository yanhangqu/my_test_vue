<template>
  <div class="shot-container">
    <!-- 左侧边栏 -->
    <Sidebar :shot="currentShot" />

    <!-- 右侧主内容 -->
    <div class="main-content">
      <!-- 顶部标题与操作 -->
      <div class="top-bar">
        <h2>宿命之约</h2>
        <div class="action-buttons">
          <el-button type="success" icon="VideoCamera">一键转视频</el-button>
          <el-button type="success" icon="Download">导出视频</el-button>
        </div>
      </div>

      <!-- 视频预览区 -->
      <div class="preview-section" :class="{ expanded: isTimelineCollapsed }">
        <VideoCanvas :shot="currentShot" :show-subtitle="showSubtitle" />
        <!-- 小预览图（右侧缩略） -->
        <div class="mini-preview">
          <img :src="currentShot.src" alt="mini-preview" class="mini-img" />
        </div>
      </div>

      <!-- 时间轴 -->
      <Timeline
        :shots="shots"
        :total-duration="'00:20'"
        @update:collapsed="handleTimelineCollapse"
        @changeShot="handleChangeShot"
        @seek="handleTimelineSeek"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Sidebar from '@/components/shot/Sidebar.vue'
import VideoCanvas from '@/components/shot/VideoCanvas.vue'
import Timeline from '@/components/shot/Timeline.vue'
import type { Shot } from '@/components/shot/VideoCanvas.vue'
const isTimelineCollapsed = ref(false)

// 监听时间轴的播放进度变化，实现视频预览区的自动切换
const handleTimelineSeek = (progress: number) => {
  // 根据进度计算当前应该显示的分镜
  const totalDuration = 20 // 总时长20秒
  const currentTime = progress * totalDuration

  // 每个分镜5秒
  const shotIndex = Math.floor(currentTime / 5)

  // 确保索引在有效范围内
  if (shotIndex >= 0 && shotIndex < shots.value.length) {
    currentShot.value = shots.value[shotIndex]
    console.log(currentShot.value)
  }
}
const handleTimelineCollapse = collapsed => {
  isTimelineCollapsed.value = collapsed
  // 这里可以添加其他逻辑，比如调整视频区域大小
}
// 模拟分镜数据
const shots: Shot[] = ref([
  {
    id: 1,
    type: 'image',
    src: 'src/assets/images/shot/shot1.png', // 替换为实际路径，可放示例图
    subtitle: '在城市的阴影下',
    duration: '00:05'
  },
  {
    id: 2,
    type: 'image',
    src: 'src/assets/images/shot/shot2.png',
    subtitle: '分镜2 示例字幕',
    duration: '00:05'
  },
  {
    id: 3,
    type: 'image',
    src: 'src/assets/images/shot/shot3.png',
    subtitle: '分镜3 示例字幕',
    duration: '00:05'
  },
  {
    id: 4,
    type: 'image',
    src: 'src/assets/images/shot/shot4.png',
    subtitle: '分镜4 示例字幕',
    duration: '00:05'
  }
])

const currentShot = ref(shots.value[0])
const showSubtitle = ref(true)

const handleChangeShot = (index: number) => {
  currentShot.value = shots.value[index]
}
</script>

<style scoped>
.shot-container {
  user-select: none;
  display: flex;
  height: calc(100vh - 60px);
  background: #f5f7fa;
}
.main-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 24px;
}
.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.action-buttons {
  display: flex;
  gap: 8px;
}
.preview-section {
  display: flex;
  margin-bottom: 24px;
}

.expanded {
  flex: 1;
}
.mini-preview {
  background: #edede8;
  border-radius: 5px;
  padding: 10px;
}
.mini-img {
  width: 120px;
  height: 76px; /* 16:9 缩略 */
  padding-bottom: 10px;
  object-fit: cover;
  border-radius: 4px;
  cursor: pointer;
}
</style>
