<template>
  <div class="drama-idea page-container">
    <div class="nav">
      <div class="title">剧本生成-创意描述</div>
    </div>
    <div class="content">
      <div class="content-title">
        <div class="img"></div>
        开始描述您的创意
      </div>
      <div class="custom-textarea-container">
        <VideoTypeSelector
          v-model:value="selectedType"
          v-model:content="description"
          :options="videoOptions"
          @expand="handleExpand"
        />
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
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import VideoTypeSelector from '@/components/common/CustomTextareaSelector.vue'
import GenerateContentChoose from '@/components/idea/GenerateContentChoose.vue'
// textarea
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
const selectedItems = ['dagang']
const checkboxOptions = [
  { value: 'dagang', label: '大纲' },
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
  router.push({ name: 'DaramIdeaGenerate' })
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
</style>
