<template>
  <div class="idea-outline-layout">
    <div class="radio-button-box">
      <RadioButtonGroup v-model="selectedOption" :options="buttonOptions" />
    </div>
    <component :is="curComponent" :is-hide-script="true"></component>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import RadioButtonGroup from '@/components/common/RadioButtonGroup.vue'
import IdeaGenerate from './IdeaGenerate.vue'
import OutlineGenerate from './OutlineGenerate.vue'
let curComponent = ref(IdeaGenerate)
const selectedOption = ref('idea')
watch(selectedOption, newVal => {
  if (newVal === 'dagang') {
    curComponent.value = OutlineGenerate
  } else if (newVal === 'idea') {
    curComponent.value = IdeaGenerate
  }
})
const buttonOptions = ref([
  { value: 'idea', label: '无模板填写' },
  { value: 'dagang', label: '有模板填写' }
])
</script>

<style lang="scss" scoped>
.idea-outline-layout {
  font-size: 18px;
  .radio-button-box {
    padding: 10px 0 0 40px;
    :deep(.radio-button-group) {
      .radio-btn {
        height: 40px;
      }
    }
  }
}
</style>
