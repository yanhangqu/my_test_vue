<template>
  <div class="recommend-list">
    <div class="label">推荐</div>
    <div class="items">
      <div
        v-for="(item, index) in items"
        :key="index"
        class="item"
        @click="selectCloth(item)"
        :class="{ item1: item.img.length > 1, active: isSelected(item) || item.id === selectId }"
      >
        <img :src="img" alt="推荐服装" v-for="img in item?.img" />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue'
const emit = defineEmits(['select'])
const selectedModel = ref(null)
const selectCloth = item => {
  selectedModel.value = item
  emit('select', item)
}
const props = defineProps({
  items: {
    type: Array,
    default: () => [
      {
        img: Array<String>,
        id: String
      }
    ]
  },
  selectId: {
    type: String,
    default: ''
  }
})
const isSelected = (model: Model) => {
  return selectedModel.value && selectedModel.value.img === model.img
}
</script>

<style scoped lang="scss">
.recommend-list {
  display: flex;
  align-items: center;
  gap: 20px;
}

.items {
  display: flex;
  gap: 10px;
}

.item {
  width: 50px;
  height: 50px;
  overflow: hidden;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.2s;
  &:hover {
    transform: scale(1.1);
  }
  img {
    width: 50px;
    height: 50px;
    object-fit: cover;
  }
}

.item1 {
  width: 105px;
  display: flex;
  gap: 5px;
  &.active,
  &:hover {
    border: 1px solid var(--color-button-background-linear-green1);
  }
}
</style>
