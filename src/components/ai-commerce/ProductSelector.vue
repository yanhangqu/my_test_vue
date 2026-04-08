<template>
  <div class="model-select">
    <span class="label">替换商品选择</span>

    <!-- 模特列表 -->
    <div class="model-list">
      <div
        v-for="(model, index) in products"
        :key="index"
        class="model-item"
        @click="selectModel(model)"
      >
        <img
          :src="model.img"
          alt="商品"
          :class="isSelected(model) || model.id === selectId ? 'active' : ''"
        />
        <p>{{ model.name }}</p>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
const emit = defineEmits(['select'])
// 定义类型
interface Model {
  id: string
  img: string
}
const props = defineProps<{
  products: { name: string; img: string; id: string }[]
  selectId: string
}>()
const selectedModel = ref<Model | null>(null)
const selectModel = (model: Model) => {
  selectedModel.value = model
  emit('select', model)
}
// 检查是否选中该模特
const isSelected = (model: Model) => {
  return selectedModel.value && selectedModel.value.img === model.img
}
</script>

<style scoped lang="scss">
.model-select {
  margin-bottom: 20px;
}

.model-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
  max-height: 250px;
  overflow: auto;
}

.model-item {
  width: 80px;
  text-align: center;
  cursor: pointer;
  transition: transform 0.2s;
  img {
    width: 80px;
    height: 80px;
    object-fit: cover;
    border-radius: 8px;
    &:hover,
    &.active {
      border: 1px solid var(--color-button-background-linear-green1);
    }
  }
  p {
    font-size: 12px;
    margin-top: 5px;
  }
}
</style>
