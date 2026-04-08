<template>
  <div class="drama-idea-generate page-container">
    <div class="nav">
      <div class="title">我有创意-生成阶段</div>
    </div>
    <div class="content">
      <div class="detail">
        <div>
          <span>视频类型</span><span class="value">{{ videoType }}</span>
        </div>
        <div>
          <span>剧本名称</span><span class="value">{{ dramaName }}</span>
        </div>
        <div>
          <span>剧本内容查看</span>
          <div>
            <RadioButtonGroup v-model="selectedOption" :options="buttonOptions" />
          </div>
        </div>
      </div>
      <component
        :is="curComponent"
        @get-drama-name="handleGetDramaName"
        :is-hide-script="true"
      ></component>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue'
import RadioButtonGroup from '@/components/common/RadioButtonGroup.vue'
import OutlineGenerate from '@/components/idea/OutlineGenerate.vue'
import IdeaGenerate from '@/components/idea/IdeaGenerate.vue'
import ScriptGenerate from '@/components/idea/ScriptGenerate.vue'

// TODO 通过上一个页面传过来
let dramaName = ref('随意吧')
const handleGetDramaName = (name: string) => {
  dramaName.value = name
}
// TODO 通过上一个页面传过来
const videoType = ref('剧情片')
let curComponent = ref(ScriptGenerate)
const selectedOption = ref('juben')
watch(selectedOption, newVal => {
  if (newVal === 'dagang') {
    curComponent.value = OutlineGenerate
  } else if (newVal === 'idea') {
    curComponent.value = IdeaGenerate
  } else if (newVal === 'juben') {
    curComponent.value = ScriptGenerate
  }
})
const buttonOptions = ref([
  { value: 'juben', label: '查看剧本' },
  { value: 'dagang', label: '查看大纲' },
  { value: 'idea', label: '查看创意' }
])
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
