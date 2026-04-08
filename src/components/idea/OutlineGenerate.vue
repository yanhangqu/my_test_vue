<template>
  <div class="textarea-container">
    <div>
      <template v-for="item in textareas.slice(0, 3)">
        <VideoTypeSelector
          v-model:title="item.title"
          v-model:content="item.description"
          v-model:rows="item.rows"
          v-model:showExpandButton="item.showExpandButton"
          :showSelect="false"
          @expand="handleExpand"
        />
      </template>
    </div>
    <div>
      <template v-for="item in textareas.slice(3, 5)">
        <VideoTypeSelector
          v-model:title="item.title"
          v-model:content="item.description"
          v-model:rows="item.rows"
          :showSelect="false"
          @expand="handleExpand"
        />
      </template>
    </div>
  </div>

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
    <el-button class="btn generate-btn" @click="download()">下载大纲</el-button>
    <el-button class="btn generate-btn default-btn" @click="generate()">大纲生成视频</el-button>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, watch } from 'vue'
import VideoTypeSelector from '@/components/common/CustomTextareaSelector.vue'
import GenerateContentChoose from '@/components/idea/GenerateContentChoose.vue'
import { useRouter } from 'vue-router'
const props = defineProps({
  isHideScript: {
    type: Boolean,
    default: false
  }
})
// textarea
const form = reactive({
  idea: '',
  dramaName: '',
  des: '',
  person: '',
  dagang: ''
})

const textareas = reactive([
  {
    key: 'idea',
    title: '创意描述',
    description: form.idea,
    rows: 8
  },
  {
    key: 'dramaName',
    title: '剧本名称',
    description: form.dramaName,
    rows: 1,
    showExpandButton: false
  },
  {
    key: 'des',
    title: '剧情简介',
    description: form.des,
    rows: 8
  },
  {
    key: 'person',
    title: '人物小传',
    description: form.person,
    rows: 10
  },
  {
    key: 'dagang',
    title: '分集大纲',
    description: form.dagang,
    rows: 10
  }
])

const emit = defineEmits(['get-drama-name'])
watch(
  () => textareas[1].description,
  newVal => {
    emit('get-drama-name', newVal)
  }
)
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

// 下载大纲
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
.drama-idea-generate {
  .content {
    .detail {
      font-size: 18px;
      > div {
        display: flex;
        margin-bottom: 20px;
        &:last-child {
          margin-bottom: 0;
        }
        > span {
          &:first-child {
            margin-right: 10px;
          }
        }
        .value {
          font-size: 18px;
          color: var(--color-text-primary);
        }
      }
    }
  }
  .textarea-container {
    display: flex;
    gap: 12px;
    > div {
      flex: 1;
      :deep(.custom-textarea-selector) {
        .header-row {
          margin: 16px 0;
        }
      }
    }
  }
}
</style>
