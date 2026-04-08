<template>
  <div class="operation-section">
    <h2>视频操作</h2>

    <div class="slider-container">
      <label>亮度: {{ brightness }}%</label>
      <input
        type="range"
        min="0"
        max="200"
        :value="brightness"
        @input="$emit('update:brightness', $event.target.value)"
      />
    </div>

    <div class="slider-container">
      <label>对比度: {{ contrast }}%</label>
      <input
        type="range"
        min="0"
        max="200"
        :value="contrast"
        @input="$emit('update:contrast', $event.target.value)"
      />
    </div>

    <div class="slider-container">
      <label>饱和度: {{ saturation }}%</label>
      <input
        type="range"
        min="0"
        max="200"
        :value="saturation"
        @input="$emit('update:saturation', $event.target.value)"
      />
    </div>

    <div class="controls">
      <button @click="$emit('rotate')" :disabled="processing || !videoFile || !ffmpegLoaded">
        旋转90°
      </button>
      <button @click="$emit('add-watermark')" :disabled="processing || !videoFile || !ffmpegLoaded">
        添加水印
      </button>
      <button @click="$emit('crop')" :disabled="processing || !videoFile || !ffmpegLoaded">
        裁剪视频
      </button>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    brightness: Number,
    contrast: Number,
    saturation: Number,
    processing: Boolean,
    videoFile: Object,
    ffmpegLoaded: Boolean
  },

  emits: [
    'update:brightness',
    'update:contrast',
    'update:saturation',
    'rotate',
    'add-watermark',
    'crop'
  ]
}
</script>

<style scoped>
.operation-section {
  margin-top: 25px;
}

.slider-container {
  margin: 15px 0;
}

label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
}

input[type='range'] {
  width: 100%;
  height: 10px;
  border-radius: 5px;
  background: linear-gradient(90deg, #6a11cb, #2575fc);
  outline: none;
  -webkit-appearance: none;
}

input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: white;
  cursor: pointer;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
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
</style>
