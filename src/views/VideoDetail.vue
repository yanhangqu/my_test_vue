<template>
  <div class="video-detail">
    <VideoDetailModal v-model:visible="isVisible" :video="videoInfo" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import VideoDetailModal from '@/components/video/VideoDetailModal.vue'
import { getVideoById } from '@/api/index'
const isVisible = ref(false)
const route = useRoute()
const videoInfo = ref({})
onMounted(async () => {
  const { info } = await getVideoById({ id: route.query.id })
  videoInfo.value = { ...info }
  isVisible.value = true
})
</script>

<style scoped>
.video-detail {
  color: white;
}
</style>
