<template>
  <div class="drama-idea page-container">
    <div class="nav">
      <div class="title">剧本生成-我有大纲</div>
    </div>
    <div class="content">
      <div class="detail">
        <VideoTypeSelector
          v-model:value="selectedType"
          v-model:content="description"
          :options="videoOptions"
          :hideTextarea="true"
          @expand="handleExpand"
        />
        <div>
          <span>剧本名称</span><span class="value">{{ dramaName }}</span>
        </div>
      </div>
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
      <div class="custom-textarea-container">
        <div class="container">
          <GenerateContentChoose
            @choose-change="onChooseChange"
            :checkboxOptions="checkboxOptions"
            :selectedItems="selectedItems"
          />
        </div>
        <div class="btn-group">
          <div class="star-log">星币消耗明细</div>
          <el-button class="btn generate-btn" @click="generate()">立即生成</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import VideoTypeSelector from '@/components/common/CustomTextareaSelector.vue'
import GenerateContentChoose from '@/components/idea/GenerateContentChoose.vue'

// textarea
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
const selectedType = ref('')
const description = ref('')
const videoOptions = [
  { value: 'plot', label: '剧情片' },
  { value: 'anime', label: '动漫' },
  { value: 'documentary', label: '纪录片' },
  { value: 'mv', label: 'MV' },
  { value: 'advertise', label: '广告' }
]

// 自定义多选样式
const selectedItems = ['juben']
const checkboxOptions = [
  { value: 'juben', label: '剧本' },
  { value: 'fenjing', label: '分镜' }
]
// TODO 自定义多选样式
const onChooseChange = (type, val) => {
  console.log(type)
  console.log(val)
}
// TODO 智能扩写
const handleExpand = () => {}

// 立即生成
const router = useRouter()
const generate = () => {
  router.push({ name: 'DaramIdeaGenerate2' })
}
</script>

<style lang="scss" scoped>
.content-title {
  .img {
    display: inline-block;
    width: 80px;
    height: 72px;
    margin-right: 2px;
    background-image: url('../../assets/images/idea/title-img.png');
    background-size: 80px 72px;
    background-repeat: no-repeat;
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
</style>
