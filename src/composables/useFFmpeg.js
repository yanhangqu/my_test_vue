import { ref } from 'vue'
import { FFmpeg } from '@ffmpeg/ffmpeg'
import { toBlobURL } from '@ffmpeg/util'

export function useFFmpeg() {
  const ffmpegLoaded = ref(false)
  const ffmpeg = new FFmpeg()

  async function initFFmpeg() {
    // ffmpeg.on('log', ({ type, message }) => {
    //   console.log(type + message)
    // })
    await ffmpeg.load({
      coreURL: await toBlobURL(`/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`/ffmpeg-core.wasm`, 'application/wasm'),
      workerURL: await toBlobURL(`/ffmpeg-core.worker.js`, 'text/javascript')
    })
    ffmpegLoaded.value = true
  }
  return { ffmpeg, ffmpegLoaded, initFFmpeg }
}
