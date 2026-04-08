<!-- src/components/SkeletonCard.vue -->
<template>
  <div class="skeleton-card" :style="{ gridRowEnd: `span ${gridSpan}` }">
    <div class="skeleton-thumb"></div>
    <div class="skeleton-content">
      <div class="skeleton-line medium"></div>
      <div class="skeleton-line short"></div>
      <div class="skeleton-footer">
        <div class="skeleton-line"></div>
        <div class="skeleton-line"></div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SkeletonCard',
  props: {
    gridSpan: {
      type: Number,
      default: 200
    }
  }
}
</script>

<style scoped>
.skeleton-card {
  width: 320px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  overflow: hidden;
  animation: skeletonPulse 1.5s infinite;
}

@keyframes skeletonPulse {
  0% {
    opacity: 0.6;
  }
  50% {
    opacity: 0.3;
  }
  100% {
    opacity: 0.6;
  }
}

.skeleton-thumb {
  height: 0;
  padding-bottom: 56.25%;
  background: var(--color-button-background-transparent);
}

.skeleton-content {
  padding: 18px;
}

.skeleton-line {
  height: 16px;
  background: var(--color-button-background-transparent);
  border-radius: 4px;
  margin-bottom: 10px;
}

.skeleton-line.short {
  width: 60%;
}

.skeleton-line.medium {
  width: 80%;
}

.skeleton-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 15px;
}

.skeleton-footer .skeleton-line {
  width: 40px;
}
</style>
