<template>
  <div class="generate-content-choose">
    <div class="choose-container">
      <CheckboxButtonGroup
        v-model="selectedItems"
        title="生成内容选择（多选）"
        :options="checkboxOptions"
      />
      <el-button v-if="props.showBtn" class="btn generate-button" @click="generate"
        >立即生成</el-button
      >
    </div>
    <div class="input-container" v-if="showEpisodeInput || showSceneInput || showLensInput">
      <el-form :model="form" label-width="80px" class="content-form">
        <!-- 集数 -->
        <el-form-item label="集数" class="form-item" v-if="showEpisodeInput">
          <el-input v-model="form.episode" placeholder="0个" />
        </el-form-item>

        <!-- 单集场景数 -->
        <el-form-item label="单集场景数" class="form-item" v-if="showSceneInput">
          <el-input v-model="form.scene" placeholder="0个" />
        </el-form-item>

        <!-- 单场景分镜数 -->
        <el-form-item label="单场景分镜数" class="form-item" v-if="showLensInput">
          <el-input v-model="form.lens" placeholder="0个" />
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch, computed } from 'vue'
import CheckboxButtonGroup from '@/components/idea/CheckboxButtonGroup.vue'
const props = defineProps({
  checkboxOptions: {
    type: Array,
    default: () => [
      { value: 'dagang', label: '大纲' },
      { value: 'juben', label: '剧本' },
      { value: 'fenjing', label: '分镜' }
    ]
  },
  selectedItems: {
    type: Array,
    default: () => ['dagang']
  },
  showBtn: {
    type: Boolean,
    default: false
  }
})

const selectedItems = ref(props.selectedItems)
const checkboxOptions = ref(props.checkboxOptions)
const form = reactive({
  episode: '',
  scene: '',
  lens: ''
})

const emit = defineEmits('choose-change', 'generate')

// 计算属性：判断是否显示对应的输入框
const showEpisodeInput = computed(
  () => selectedItems.value.includes('juben') || selectedItems.value.includes('fenjing')
)
const showSceneInput = computed(
  () => selectedItems.value.includes('juben') || selectedItems.value.includes('fenjing')
)
const showLensInput = computed(() => selectedItems.value.includes('fenjing'))

const selectedItemsCopy = computed(() => {
  return JSON.parse(JSON.stringify(selectedItems.value))
})

const generate = () => {
  emit('generate', [...selectedItems.value], { ...form })
}
// 监听 selectedItems，取消选中时清空对应的字段
watch(
  selectedItemsCopy,
  (newVal, oldVal) => {
    const wasFenjingSelected = oldVal.includes('fenjing')
    const wasJubenSelected = oldVal.includes('juben')
    const isFenjingSelected = newVal.includes('fenjing')
    const isJubenSelected = newVal.includes('juben')
    // 如果取消选中 'fenjing'，清空 lens
    if (wasFenjingSelected && !isFenjingSelected) {
      form.lens = ''
    }
    // 如果同时不包含 'fenjing' 和 'juben'，清空 episode 和 scene
    if (!isFenjingSelected && !isJubenSelected) {
      form.episode = ''
      form.scene = ''
    }
    // 如果取消选中 'juben'（并且 'fenjing' 也不存在），清空 episode 和 scene
    if (wasJubenSelected && !isJubenSelected && !isFenjingSelected) {
      form.episode = ''
      form.scene = ''
    }
    emit('choose-change', [...newVal], { ...form })
  },
  { deep: true }
)

// 监听 form 变化
watch(
  () => ({ ...form }),
  newVal => {
    emit('choose-change', [...selectedItems.value], newVal)
  },
  { deep: true }
)
</script>

<style scoped lang="scss">
.generate-content-choose {
  .choose-container {
    display: flex;
  }
  .input-container {
    margin-top: 20px;
    .content-form {
      display: flex;
    }
    :deep(.el-form-item__label) {
      width: auto !important;
      text-align: right;
      white-space: nowrap;
      color: var(--color-text-primary);
    }
    :deep(.el-form-item) {
      display: flex;
      align-items: center;
      margin-right: 40px;
    }
    :deep(.el-form-item__content) {
      flex: 1;
      min-width: 0;
    }
    :deep(.el-input) {
      width: 60px;
    }
  }
}
</style>
