<!--带筛选下拉框的textarea,带智能填写，创意描述、剧本名称、剧情简介、人物小传、分集大纲-->
<template>
  <div class="custom-textarea-selector">
    <div class="header-row" v-if="showHeader">
      <span class="title" v-if="title">
        <SvgIcon name="common-star" size="38" style="margin-right: 10px" />
        {{ title }}
      </span>
      <el-select
        v-model="selectValue"
        placeholder="请选择"
        class="select-box transparent-bg"
        v-if="showSelect"
      >
        <el-option
          v-for="item in options"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </div>

    <div class="textarea-wrapper" v-if="!hideTextarea">
      <el-input
        v-model="textareaContent"
        type="textarea"
        :rows="rows"
        :placeholder="placeholder"
        class="custom-textarea"
      />
      <el-button
        type="primary"
        class="btn intelligence-btn"
        @click="handleButtonClick"
        v-if="showExpandButton"
      >
        <div class="icon-intelligent"></div>
        智能扩写
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  // 标题文本
  title: {
    type: String,
    default: '剧本类型选择'
  },
  // 是否显示标题和select区域
  showHeader: {
    type: Boolean,
    default: true
  },
  // 是否显示select框
  showSelect: {
    type: Boolean,
    default: true
  },
  //
  hideTextarea: {
    type: Boolean,
    default: false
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
  // 文本框内容
  content: {
    type: String,
    default: ''
  },
  // 文本框行数
  rows: {
    type: Number,
    default: 13
  },
  // 占位文本
  placeholder: {
    type: String,
    default:
      '1您可以在这里输入剧本的创意描述，剧情简介，人物小传，故事大纲。或者其他的想法，您所提供的新戏越丰富详细，最终生成的结果质量就越高，效果越佳。我们建议您按照阶段大纲-剧本-角色-分镜这样生成这样能达到更好的效果～'
  },
  // 是否显示智能扩写按钮
  showExpandButton: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['update:modelValue', 'update:content', 'change', 'input', 'expand'])

const selectValue = ref(props.modelValue)
const textareaContent = ref(props.content)

watch(selectValue, newVal => {
  emit('update:modelValue', newVal)
  emit('change', newVal)
})

watch(textareaContent, newVal => {
  emit('update:content', newVal)
  emit('input', newVal)
})

watch(
  () => props.modelValue,
  newVal => {
    selectValue.value = newVal
  }
)

watch(
  () => props.content,
  newVal => {
    textareaContent.value = newVal
  }
)

const handleButtonClick = () => {
  emit('expand')
}
</script>

<style scoped lang="scss">
.custom-textarea-selector {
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
    }
  }
  .textarea-wrapper {
    position: relative;
    width: 100%;
    padding-left: 20px;
    .custom-textarea {
      width: 100%;
    }

    .custom-textarea :deep(.el-textarea__inner) {
      border-color: var(--color-text-title);
      outline: var(--color-text-title);
      background: none;
      resize: vertical;
      // color: var(--color-text-primary);
    }

    .btn {
      .icon-intelligent {
        width: 16px;
        height: 13px;
        background-image: url('../../assets/images/idea/intelligent.svg');
        background-size: 16px 13px;
        margin-right: 5px;
      }
    }
  }
}
</style>
