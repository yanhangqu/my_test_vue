<template>
  <div class="base-select">
    <div class="header-row">
      <span class="title" v-if="title">
        {{ title }}
      </span>
      <el-select
        :placement="placement"
        v-model="selectValue"
        placeholder="请选择"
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
.base-select {
  width: 100%;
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
      font-size: 16px;
    }
  }
}
</style>
