<!-- 多选按钮组件 大纲、剧本、分镜-->
<template>
  <div class="checkbox-button-group flex-center">
    <span class="checkbox-title">{{ title }}</span>
    <el-button
      v-for="item in options"
      :key="item.value"
      class="btn checkbox-btn"
      :class="{ checked: isChecked(item.value) }"
      @click="toggleCheck(item.value)"
    >
      {{ item.label }}
    </el-button>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const props = defineProps({
  title: {
    type: String,
    default: '请选择'
  },
  options: {
    type: Array,
    default: () => [
      { value: 'option1', label: '选项一' },
      { value: 'option2', label: '选项二' },
      { value: 'option3', label: '选项三' }
    ]
  },
  modelValue: {
    type: Array,
    default: () => []
  }
})
const emit = defineEmits(['update:modelValue'])
const checkedValues = ref([...props.modelValue])
const isChecked = value => {
  return checkedValues.value.includes(value)
}
const toggleCheck = value => {
  const index = checkedValues.value.indexOf(value)
  if (index === -1) {
    checkedValues.value.push(value)
  } else {
    checkedValues.value.splice(index, 1)
  }
  emit('update:modelValue', checkedValues.value)
}
</script>

<style scoped lang="scss">
.checkbox-button-group {
  .checkbox-title {
    font-size: 18px;
    font-weight: bold;
  }
  .checkbox-btn {
    width: 100px;
    background: var(--color-button-background-transparent);
    color: var(--color-text-primary);
    border-radius: 5px;
    &:hover,
    &.checked {
      background: var(--color-button-background-linear-lavenderpink);
      color: var(--color-text-black);
    }
  }
}
</style>
