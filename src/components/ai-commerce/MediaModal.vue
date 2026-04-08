<!-- MediaModal.vue -->
<template>
  <teleport to="body">
    <transition name="modal-fade">
      <div class="media-modal" v-if="visible" @click="emit('close')">
        <div class="modal-content" @click.stop>
          <button class="close-btn" @click="emit('close')">&times;</button>
          <img
            v-if="mediaType === 'image'"
            :src="mediaUrl"
            class="enlarged-media"
            alt="Enlarged view"
          />
          <video
            v-else-if="mediaType === 'video'"
            :src="mediaUrl"
            controls
            class="enlarged-media"
            autoplay
            playsinline
          ></video>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup>
const props = defineProps({
  visible: {
    type: Boolean,
    required: true
  },
  mediaUrl: {
    type: String,
    required: true
  },
  mediaType: {
    type: String,
    required: true,
    validator: value => ['image', 'video'].includes(value)
  }
})

const emit = defineEmits(['close'])
</script>

<style scoped>
.media-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  position: relative;
  max-width: 90vw;
  max-height: 90vh;
}

.close-btn {
  position: absolute;
  top: -40px;
  right: 0;
  color: white;
  font-size: 35px;
  cursor: pointer;
  z-index: 1001;
  background: none;
  border: none;
}

.enlarged-media {
  max-width: 90vw;
  max-height: 85vh;
  object-fit: contain;
}

video.enlarged-media {
  min-width: 600px;
  min-height: 400px;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
</style>
