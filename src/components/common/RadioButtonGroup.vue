<!--剧本内容查看单选，查看剧本、查看大纲、查看创意-->
<template>
  <div class="radio-button-group">
    <div v-for="(option, idx) in options" :key="option.value">
      <el-button
        :disabled="option.disabled"
        class="btn radio-btn"
        :class="{ active: modelValue === option.value }"
        @click="selectOption(option.value)"
        type="button"
      >
        {{ option.label }}
      </el-button>
      <span v-if="idx !== options.length - 1">
        <SvgIcon name="aimovie-arrow" class="arrow-icon" />
      </span>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'
import SvgIcon from '@/components/SvgIcon.vue'
const props = defineProps({
  options: {
    type: Array,
    required: true,
    default: () => [],
    validator: options => {
      return options.every(opt => typeof opt === 'object' && 'value' in opt && 'label' in opt)
    }
  },
  modelValue: {
    type: [String, Number, Boolean],
    default: ''
  }
})
const emit = defineEmits(['update:modelValue'])
const selectOption = value => {
  emit('update:modelValue', value)
}
</script>

<style scoped lang="scss">
.radio-button-group {
  display: flex;
  > div {
    display: flex;
  }
  .btn {
    padding: 0 18px;
  }
  .radio-btn {
    height: 36px;
    min-height: 36px;
    background-color: var(--color-button-background-transparent);
    font-size: 14px;
    color: var(--color-text-primary);
    &:hover,
    &.active {
      background: var(--color-button-background-linear-tiffanyblue);
      color: var(--color-text-black);
    }
  }
  .arrow-icon {
    height: 12px;
    width: 6px;
  }
}
</style>
