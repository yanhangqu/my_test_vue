<template>
  <div class="idea-generate">
    <template v-for="item in textareas">
      <VideoTypeSelector
        v-model:title="item.title"
        v-model:content="item.description"
        v-model:rows="item.rows"
        :showSelect="false"
        @expand="handleExpand"
      />
    </template>
    <div class="container">
      <GenerateContentChoose
        @choose-change="onChooseChange"
        :checkboxOptions="checkboxOptions"
        :selectedItems="selectedItems"
        :showBtn="true"
        @generate="handleGenerate"
      />
    </div>
    <div class="btn-group">
      <div class="star-log">星币消耗明细</div>
      <el-button class="btn generate-btn" @click="download()">下载创意</el-button>
      <el-button class="btn generate-btn default-btn" @click="generate()">创建分镜</el-button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import VideoTypeSelector from '@/components/common/CustomTextareaSelector.vue'
import GenerateContentChoose from '@/components/idea/GenerateContentChoose.vue'
const props = defineProps({
  isHideScript: {
    type: Boolean,
    default: false
  }
})
// textarea
const form = reactive({
  idea: ''
})

const textareas = reactive([
  {
    key: 'idea',
    title: '创意描述',
    description: form.idea,
    rows: 8
  }
])

// 自定义多选样式
let selectedItems = ['juben']
const checkboxOptions = [
  { value: 'juben', label: '生成剧本' },
  { value: 'fenjing', label: '生成分镜' }
]
if (props.isHideScript) {
  checkboxOptions.splice(0, 1)
  selectedItems = ['fenjing']
}
// TODO
const onChooseChange = (type, val) => {
  console.log(type)
  console.log(val)
}

const router = useRouter()
// 立即生成，跳转到我有创意-生成第二阶段（查看剧本）
const handleGenerate = (type, val) => {
  console.log(type)
  console.log(val)
  router.push({ name: 'DaramIdeaGenerate2' })
}

// TODO 智能扩写
const handleExpand = () => {}

// 下载创意
const download = () => {
  let textarea = {}
  textareas.forEach(item => {
    textarea[item.key] = item.description
  })
  console.log(textarea)
}

const generate = () => {}
</script>

<style lang="scss" scoped>
.idea-generate {
  margin-bottom: 20px;
  :deep(.custom-textarea-selector) {
    .header-row {
      margin: 16px 0;
    }
  }
}
</style>
