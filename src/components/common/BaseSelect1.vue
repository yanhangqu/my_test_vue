<template>
  <div class="base-select1">
    <el-select
      :disabled="disabled"
      :placement="placement"
      v-model="selectValue"
      :placeholder="placeholder || '请选择'"
      class="select-box"
    >
      <el-option
        v-for="item in options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
const props = defineProps({
  // 标题文本
  title: {
    type: String,
    default: ''
  },
  // select框的选项
  options: {
    type: Array,
    default: () => [
      { value: 'option1', label: '选项1' },
      { value: 'option2', label: '选项2' }
    ]
  },
  // 初始选中的值
  modelValue: {
    type: [String, Number],
    default: ''
  },
  placement: {
    type: String,
    default: 'bottom-start'
  },
  placeholder: {
    type: String,
    default: ''
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'change'])
const selectValue = ref(props.modelValue)
watch(selectValue, newVal => {
  emit('update:modelValue', newVal)
  emit('change', newVal)
})
watch(
  () => props.modelValue,
  newVal => {
    selectValue.value = newVal
  }
)
</script>

<style scoped lang="scss">
.base-select1 {
  min-width: 120px;
  :deep(.el-select__wrapper) {
    padding: 0 12px;
    height: 48px;
    font-size: 16px;
    color: var(--color-text-title);
  }
  :deep(.el-select__placeholder) {
    color: var(--color-text-title) !important;
    text-align: center;
  }
  :deep(.el-select__suffix) {
    // display: none;
  }
  .header-row {
    display: flex;
    align-items: center;
    margin-bottom: 25px;
    .title {
      margin-right: 10px;
      font-weight: bold;
      display: flex;
      align-items: center;
    }

    .select-box {
      width: 200px;
    }
  }
}
</style>
