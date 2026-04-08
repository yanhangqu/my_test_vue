<template>
  <div>
    <video ref="videoPlayer" class="video-js vjs-default-skin" controls preload="auto"></video>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import videojs from 'video.js'
import 'video.js/dist/video-js.css'

const videoPlayer = ref(null)
let player = null

onMounted(() => {
  initVideoPlayer()
})

const initVideoPlayer = () => {
  player = videojs(videoPlayer.value, {
    controls: true,
    sources: [
      {
        src: 'https://vjs.zencdn.net/v/oceans.mp4',
        type: 'video/mp4'
      }
    ]
  })

  player.ready(() => {
    // 动态添加字幕（兼容性更好）
    player.addRemoteTextTrack(
      {
        kind: 'subtitles',
        src: '/test.vtt', // 确保文件在public目录
        srclang: 'zh',
        label: '中文',
        default: true
      },
      false
    )
    const textTracks = player.textTracks()
    for (let i = 0; i < textTracks.length; i++) {
      if (textTracks[i].language === 'zh') {
        textTracks[i].mode = 'showing' // 强制显示
      }
    }
    // 获取所有字幕轨道
    const tracks = document.querySelector('video').textTracks
    for (let i = 0; i < tracks.length; i++) {
      console.log(tracks[i])
    }
  })

  // 监听错误
  player.on('error', () => {
    console.error('字幕加载失败，请检查路径和CORS设置')
  })
}
</script>
