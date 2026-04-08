<template>
  <div>
    <h2>滤镜效果</h2>
    <div class="filter-grid">
      <div
        v-for="(filter, index) in filters"
        :key="index"
        class="filter-item"
        :class="{ active: selectedFilter === filter.name }"
        @click="$emit('select-filter', filter.name)"
      >
        <div class="filter-preview" :style="{ backgroundImage: `url(${filter.preview})` }"></div>
        <div class="filter-name">{{ filter.name }}</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    filters: Array,
    selectedFilter: String
  },

  emits: ['select-filter']
}
</script>

<style scoped>
.filter-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
  margin-top: 20px;
}

.filter-item {
  aspect-ratio: 1/1;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  position: relative;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.filter-item:hover,
.filter-item.active {
  transform: scale(1.05);
  border-color: #6a11cb;
}

.filter-preview {
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
}

.filter-name {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.7);
  padding: 5px;
  text-align: center;
  font-size: 0.9rem;
}
</style>
