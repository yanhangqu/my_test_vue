<template>
  <div class="start-page-layout">
    <video
      v-if="showVideo"
      id="myVideo"
      class="fullscreen-video"
      disablePictureInPicture
      muted
      @ended="handleVideoEnd"
      src="@/assets/start.mov"
    />
    <!-- <div v-else-if="!showVideo" id="content" class="content"><StartPage /></div> -->
  </div>
</template>

<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import StartPage from './StartPage.vue'
import { useRouter } from 'vue-router'
const showVideo = ref(true)
const router = useRouter()
const handleVideoEnd = () => {
  showVideo.value = false
  router.push({ name: 'Index' })
}

const handleKeyDown = async event => {
  await nextTick()
  const video = document.getElementById('myVideo')
  // 空格键的keyCode为32
  if (event.keyCode === 32) {
    // 阻止默认行为（页面滚动）
    event.preventDefault()
    // 切换播放/暂停
    if (video.paused) {
      video.play()
    } else {
      video.pause()
    }
  }
}
onMounted(() => {
  document.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyDown)
})
// onMounted(async () => {
//   await nextTick()
//   const video = document.getElementById('myVideo')
//   video.addEventListener('ended', () => {
//     // 获取视频最后一帧
//     const canvas = document.createElement('canvas')
//     canvas.width = video.videoWidth
//     canvas.height = video.videoHeight
//     const ctx = canvas.getContext('2d')
//     ctx.drawImage(video, 0, 0)
//     const finalFrame = canvas.toDataURL('image/jpeg')

//     // 创建覆盖层
//     const overlay = document.getElementById('content')
//     overlay.style.backgroundImage = `url(${finalFrame})`
//     // overlay.style.opacity = 0

//     // // 渐变过渡
//     // overlay.animate([{ opacity: 0 }, { opacity: 1 }], {
//     //   duration: 1000,
//     //   easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
//     //   fill: 'forwards'
//     // })
//   })
// })
</script>
<style lang="scss" scoped>
.start-page-layout {
  position: relative;
  overflow: hidden;
  width: 100vw;
  height: 100vh;
  // background-image: url('../assets/images/index-bg.png');
  .fullscreen-video {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .content {
    background-size: cover;
  }
}
</style>
