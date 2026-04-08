<template>
  <div class="video-editor">
    <div class="app-grid">
      <div class="panel">
        <VideoPreview
          :videoFile="videoFile"
          :outputUrl="outputUrl"
          @file-uploaded="handleFileUpload"
        />

        <div class="error" v-if="error">{{ error }}</div>

        <div class="controls">
          <button @click="processVideo" :disabled="processing || !videoFile || !ffmpegLoaded">
            <span v-if="processing">处理中...</span>
            <span v-else>应用滤镜</span>
          </button>
          <button @click="reset" :disabled="processing">重置</button>
          <button @click="downloadVideo" :disabled="processing || !outputUrl">下载结果</button>
        </div>

        <ProgressBar v-if="processing" :progress="progress" />

        <div class="status">
          {{ statusMessage }}
        </div>
      </div>

      <div class="panel">
        <FilterSelector
          :filters="filters"
          :selectedFilter="selectedFilter"
          @select-filter="selectFilter"
        />

        <VideoOperations
          :brightness="brightness"
          :contrast="contrast"
          :saturation="saturation"
          @update:brightness="brightness = $event"
          @update:contrast="contrast = $event"
          @update:saturation="saturation = $event"
          @rotate="rotateVideo"
          @add-watermark="addWatermark"
          @crop="cropVideo"
          :processing="processing"
          :videoFile="videoFile"
          :ffmpegLoaded="ffmpegLoaded"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useFFmpeg } from '@/composables/useFFmpeg'
import VideoPreview from './VideoPreview.vue'
import FilterSelector from './FilterSelector.vue'
import VideoOperations from './VideoOperations.vue'
import ProgressBar from './ProgressBar.vue'
import { filters } from '@/assets/filter-previews'
import { fetchFile } from '@ffmpeg/util'

export default {
  components: {
    VideoPreview,
    FilterSelector,
    VideoOperations,
    ProgressBar
  },

  setup() {
    // 响应式数据
    const videoFile = ref(null)
    const outputUrl = ref(null)
    const processing = ref(false)
    const progress = ref(0)
    const statusMessage = ref('')
    const selectedFilter = ref('Normal')
    const brightness = ref(100)
    const contrast = ref(100)
    const saturation = ref(100)
    const error = ref('')

    // 使用 FFmpeg 组合式函数
    const { ffmpeg, ffmpegLoaded, initFFmpeg } = useFFmpeg(progress)

    // 文件上传处理
    const handleFileUpload = file => {
      videoFile.value = file
      error.value = ''
    }

    // 选择滤镜
    const selectFilter = filterName => {
      selectedFilter.value = filterName
    }

    // 处理视频
    const processVideo = async () => {
      if (!ffmpeg || !videoFile.value || processing.value || !ffmpegLoaded.value) return

      try {
        processing.value = true
        statusMessage.value = '开始处理视频...'
        progress.value = 0

        const ff = ffmpeg
        const inputFileName = 'input.mp4'
        const outputFileName = 'output.mp4'

        // 将视频文件写入FFmpeg文件系统
        await await ff.writeFile(inputFileName, await fetchFile(videoFile.value))

        // 构建FFmpeg命令
        let command = ['-i', inputFileName]

        // 应用滤镜
        let filterComplex = []

        // 基础颜色调整
        filterComplex.push(
          `eq=brightness=${(brightness.value - 100) * 0.02}:contrast=${contrast.value / 100}:saturation=${saturation.value / 100}`
        )

        // 应用预设滤镜
        if (selectedFilter.value !== 'Normal') {
          switch (selectedFilter.value) {
            case 'Vintage':
              filterComplex.push(
                'colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131'
              )
              break
            case 'Black & White':
              filterComplex.push('hue=s=0')
              break
            case 'Cool':
              filterComplex.push('colorbalance=rs=-0.2:gs=0.1:bs=0.3')
              break
            case 'Warm':
              filterComplex.push('colorbalance=rs=0.3:gs=0.1:bs=-0.2')
              break
            case 'Cinematic':
              filterComplex.push('curves=preset=color_negative')
              break
            case 'Dreamy':
              filterComplex.push('boxblur=lr=2:lp=1')
              filterComplex.push('hue=h=15:s=1.2')
              break
            case 'Neon':
              filterComplex.push('edgedetect=low=0.1:high=0.4')
              filterComplex.push('hue=h=90:s=2')
              break
          }
        }

        // 组合滤镜
        if (filterComplex.length > 0) {
          command.push('-vf', filterComplex.join(','))
        }

        // 输出设置
        command.push('-c:v', 'libx264', '-preset', 'fast', '-crf', '22', outputFileName)

        // 执行FFmpeg命令
        await ff.exec(command)

        // 读取处理后的视频

        // 使用示例
        const data = await ff.readFile(outputFileName)

        // 创建URL用于预览和下载
        outputUrl.value = URL.createObjectURL(new Blob([data.buffer], { type: 'video/mp4' }))

        statusMessage.value = '视频处理完成!'
        error.value = ''
      } catch (err) {
        console.error('处理视频出错:', err)
        statusMessage.value = '视频处理失败'
        error.value = `处理错误: ${err.message}`
      } finally {
        processing.value = false
      }
    }

    // 旋转视频
    const rotateVideo = async () => {
      if (!ffmpeg || !videoFile.value || processing.value || !ffmpegLoaded.value) return

      try {
        processing.value = true
        statusMessage.value = '旋转视频中...'
        progress.value = 0

        const ff = ffmpeg
        const inputFileName = 'input.mp4'
        const outputFileName = 'rotated.mp4'

        await ff.writeFile(inputFileName, await fetchFile(videoFile.value))

        await ff.exec(['-i', inputFileName, '-vf', 'transpose=1', '-c:a', 'copy', outputFileName])

        const data = await ff.readFile(outputFileName)
        outputUrl.value = URL.createObjectURL(new Blob([data.buffer], { type: 'video/mp4' }))

        statusMessage.value = '视频旋转完成!'
        error.value = ''
      } catch (err) {
        console.error('旋转视频出错:', err)
        statusMessage.value = '旋转失败'
        error.value = `旋转错误: ${err.message}`
      } finally {
        processing.value = false
      }
    }

    // 添加水印
    const addWatermark = async () => {
      if (!ffmpeg || !videoFile.value || processing.value || !ffmpegLoaded.value) return

      try {
        processing.value = true
        statusMessage.value = '添加水印中...'
        progress.value = 0

        const ff = ffmpeg
        const inputFileName = 'input.mp4'
        const outputFileName = 'watermarked.mp4'

        await ff.writeFile(inputFileName, await fetchFile(videoFile.value))

        // 创建一个文字水印
        await ff.exec([
          '-i',
          inputFileName,
          '-vf',
          "drawtext=text='My Watermark':fontcolor=white:fontsize=24:box=1:boxcolor=black@0.5:boxborderw=5:x=(w-text_w)/2:y=h-text_h-20",
          '-codec:a',
          'copy',
          outputFileName
        ])

        const data = await ff.readFile(outputFileName)
        outputUrl.value = URL.createObjectURL(new Blob([data.buffer], { type: 'video/mp4' }))

        statusMessage.value = '水印添加完成!'
        error.value = ''
      } catch (err) {
        console.error('添加水印出错:', err)
        statusMessage.value = '添加水印失败'
        error.value = `水印错误: ${err.message}`
      } finally {
        processing.value = false
      }
    }

    // 裁剪视频
    const cropVideo = async () => {
      if (!ffmpeg || !videoFile.value || processing.value || !ffmpegLoaded.value) return

      try {
        processing.value = true
        statusMessage.value = '裁剪视频中...'
        progress.value = 0

        const ff = ffmpeg
        const inputFileName = 'input.mp4'
        const outputFileName = 'cropped.mp4'

        await ff.writeFile(inputFileName, await fetchFile(videoFile.value))

        // 裁剪为正方形 (中间部分)
        await ff.exec([
          '-i',
          inputFileName,
          '-vf',
          'crop=in_h:in_h',
          '-c:a',
          'copy',
          outputFileName
        ])

        const data = await ff.readFile(outputFileName)
        outputUrl.value = URL.createObjectURL(new Blob([data.buffer], { type: 'video/mp4' }))

        statusMessage.value = '视频裁剪完成!'
        error.value = ''
      } catch (err) {
        console.error('裁剪视频出错:', err)
        statusMessage.value = '裁剪失败'
        error.value = `裁剪错误: ${err.message}`
      } finally {
        processing.value = false
      }
    }

    // 下载处理后的视频
    const downloadVideo = () => {
      if (!outputUrl.value) return

      const a = document.createElement('a')
      a.href = outputUrl.value
      a.download = 'edited_video.mp4'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    }

    // 重置
    const reset = () => {
      videoFile.value = null
      outputUrl.value = null
      selectedFilter.value = 'Normal'
      brightness.value = 100
      contrast.value = 100
      saturation.value = 100
      statusMessage.value = ''
      progress.value = 0
      error.value = ''
    }

    // 初始化
    onMounted(() => {
      initFFmpeg().catch(err => {
        error.value = `初始化失败: ${err.message}`
      })
    })

    return {
      videoFile,
      outputUrl,
      processing,
      progress,
      statusMessage,
      selectedFilter,
      brightness,
      contrast,
      saturation,
      filters,
      ffmpegLoaded,
      error,
      handleFileUpload,
      selectFilter,
      processVideo,
      rotateVideo,
      addWatermark,
      cropVideo,
      downloadVideo,
      reset
    }
  }
}
</script>

<style scoped>
.video-editor {
  width: 100%;
}

.app-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
}

@media (max-width: 900px) {
  .app-grid {
    grid-template-columns: 1fr;
  }
}

.panel {
  background: rgba(30, 30, 50, 0.7);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  border: 1px solid var(--color-button-background-transparent);
}

.controls {
  display: flex;
  gap: 10px;
  margin-top: 15px;
  flex-wrap: wrap;
}

button {
  background: linear-gradient(45deg, #6a11cb, #2575fc);
  color: white;
  border: none;
  padding: 12px 20px;
  border-radius: 50px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  flex: 1;
  min-width: 120px;
}

button:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
}

button:disabled {
  background: #555;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.status {
  text-align: center;
  margin-top: 10px;
  font-size: 0.9rem;
  min-height: 24px;
}

.error {
  color: #ff6b6b;
  text-align: center;
  margin-top: 10px;
}
</style>
