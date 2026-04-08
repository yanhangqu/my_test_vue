<template>
  <div>
    <h2>视频预览</h2>
    <div class="video-container">
      <div v-if="!videoFile" class="upload-area" @click="triggerFileInput">
        <div class="upload-icon">📁</div>
        <p>点击或拖放视频文件到此处</p>
        <p class="subtitle">支持 MP4, WebM, MOV 格式</p>
        <p class="subtitle">建议文件小于 20MB</p>
        <input
          type="file"
          ref="fileInput"
          @change="handleFileChange"
          accept="video/*"
          style="display: none"
        />
      </div>
      <video v-else ref="videoPlayer" controls>
        <source :src="videoUrl" :type="videoType" />
      </video>
    </div>

    <div class="result-section" v-if="outputUrl">
      <h3>处理结果</h3>
      <video
        :src="outputUrl"
        controls
        style="width: 100%; border-radius: 10px; margin-top: 10px"
      ></video>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue'

const props = defineProps({
  videoFile: Object,
  outputUrl: String
})

const emit = defineEmits(['file-uploaded'])

const fileInput = ref(null)
const videoPlayer = ref(null)
const videoUrl = ref('')

const videoType = computed(() => {
  if (!props.videoFile) return ''
  return props.videoFile.type || 'video/mp4'
})

const triggerFileInput = () => {
  fileInput.value.click()
}

const handleFileChange = event => {
  const file = event.target.files[0]
  if (!file) return

  // 验证文件类型
  if (!file.type.startsWith('video/')) {
    alert('请上传有效的视频文件')
    return
  }

  // 限制文件大小 (20MB)
  if (file.size > 20 * 1024 * 1024) {
    alert('文件大小不能超过20MB')
    return
  }

  emit('file-uploaded', file)
  videoUrl.value = URL.createObjectURL(file)
}

// 监听videoFile变化
watch(
  () => props.videoFile,
  newFile => {
    if (newFile && videoPlayer.value) {
      videoUrl.value = URL.createObjectURL(newFile)
    }
  }
)
</script>

<style scoped>
.video-container {
  position: relative;
  background: var(--color-text-black);
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 20px;
  aspect-ratio: 16/9;
}

video {
  width: 100%;
  height: 100%;
  display: block;
}

.upload-area {
  border: 2px dashed rgba(255, 255, 255, 0.3);
  border-radius: 10px;
  padding: 40px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.upload-area:hover {
  border-color: #6a11cb;
  background: rgba(106, 17, 203, 0.1);
}

.upload-icon {
  font-size: 3rem;
  margin-bottom: 15px;
  color: #6a11cb;
}

.subtitle {
  font-size: 1rem;
  opacity: 0.8;
  margin: 5px 0;
}

.result-section {
  margin-top: 20px;
}
</style>
