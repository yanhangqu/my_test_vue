<template>
  <div class="style-info">
    <!--尺寸，创意想象力，类别，选择风格-->
    <div class="other-container">
      <div class="flex-start">
        <div class="block">
          <SvgIcon name="common-star" size="38" />
          <span class="label">尺寸</span>
          <div class="size-container">
            <div class="size-item" v-for="sizeItem in sizeItems">
              <div
                class="size"
                :class="[sizeItem.cls, sizeItem.text === form.size ? 'active' : '']"
                @click="changeSize(sizeItem.text)"
              ></div>
              <div class="size-text">{{ sizeItem.text }}</div>
            </div>
          </div>
        </div>
        <div class="input-container">
          <el-form :model="inputForm" label-width="80px" class="content-form">
            <!-- 集数 -->
            <el-form-item label="集数" class="form-item">
              <el-input v-model="inputForm.episode" placeholder="0个" />
            </el-form-item>
            <!-- 单集场景数 -->
            <el-form-item label="场景总数" class="form-item">
              <el-input v-model="inputForm.scene" placeholder="0个" />
            </el-form-item>
            <!-- 单场景分镜数 -->
            <el-form-item label="分镜总数" class="form-item shots">
              <el-input v-model="inputForm.lens" placeholder="0个" />
            </el-form-item>
          </el-form>
        </div>
      </div>
      <div class="block">
        <SvgIcon name="common-star" size="38" />
        <span class="label">创意想象力</span>
        <el-slider v-model="form.imagine" class="custom-slider"></el-slider>
      </div>
      <div class="block">
        <SvgIcon name="common-star" size="38" />
        <span class="label">类别</span>
        <RadioButtonGroup v-model="form.category" :options="categoryOptions" />
      </div>
    </div>
  </div>
  <div class="style-block">
    <div class="label">选择风格</div>
    <div class="style-box">
      <div
        class="style-item flex-center"
        :style="{ 'background-image': `url(${styleItem.url})` }"
        :class="[styleItem.id === form.styleId ? 'active' : '']"
        @click="changeStyle(styleItem.id)"
        v-for="(styleItem, styleIndex) in styleItems"
        :key="styleIndex"
      >
        <SvgIcon
          name="common-selected"
          size="30"
          class="selected-btn"
          v-show="styleItem.id === form.styleId"
        />
        <p>{{ styleItem.name }}</p>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import RadioButtonGroup from '@/components/common/RadioButtonGroup.vue'
import { getCategoryByVideoType, getStyleByVideoType } from '@/api/plot1'
import type { BaseResponse } from '@/types/api.d.ts'
import { useRoute } from 'vue-router'
import { VIDEO_TYPE_ENUM } from '@/config/constants'

let inputForm = ref({
  episode: '',
  scene: '',
  lens: ''
})
const form = reactive({
  size: '16:9',
  imagine: 50,
  category: 'love',
  styleId: '',
  styleText: '',
  categoryText: ''
})
// 尺寸
const sizeItems = ref([
  {
    text: '16:9',
    cls: 'size-16-9'
  },
  {
    text: '9:16',
    cls: 'size-9-16'
  },
  {
    text: '4:3',
    cls: 'size-4-3'
  },
  {
    text: '3:4',
    cls: 'size-3-4'
  }
])
const changeSize = (curSize: string) => {
  form.size = curSize
}

const videoType = ref(1)
const route = useRoute()
watch(
  () => route.params.type,
  videoTypeVal => {
    videoType.value = VIDEO_TYPE_ENUM[videoTypeVal]
  },
  { immediate: true }
)
const props = defineProps({
  episodeItems: {
    type: Array,
    default: () => []
  }
})
watch(
  () => props.episodeItems,
  newVal => {
    if (newVal[0]?.name) {
      const data = {
        episode: 1,
        scene: 12,
        lens: 12
      }
      inputForm.value = { ...data }
    }
  },
  { immediate: true }
)
// 类别
const categoryOptions = ref([])
const getCategory = () => {
  getCategoryByVideoType({ videoType: videoType.value }).then((res: BaseResponse) => {
    const { code, info, msg } = res
    if (code === 0) {
      const transformedData = info.map(item => ({
        value: item.id,
        label: item.name
      }))
      categoryOptions.value = transformedData
      form.category = transformedData[0].value
    } else {
      ElMessage.error(msg)
    }
  })
}
interface Style {
  id: string
  url: string
  name: string
}

watch(
  () => form.styleId,
  newVal => {
    const item = styleItems.value.find(styleItem => styleItem.id === newVal)
    form.styleText = item['name']
  }
)
watch(
  () => form.category,
  newVal => {
    const categoryItem = categoryOptions.value.find(item => item.value === newVal)
    form.categoryText = categoryItem['label']
  }
)
// 风格
const styleItems = ref<Style[]>([])
const getStyle = () => {
  getStyleByVideoType({ videoType: videoType.value }).then((res: BaseResponse) => {
    const { code, info, msg } = res
    if (code === 0) {
      styleItems.value = info
      form.styleId = info[0].id
    } else {
      ElMessage.error(msg)
    }
  })
}
const changeStyle = (id: string) => {
  form.styleId = id
}
// 明确暴露给父组件的属性
defineExpose({
  form
})
onMounted(() => {
  getCategory()
  getStyle()
})
</script>

<style lang="scss" scoped>
.style-info {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
  .input-container {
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
    .shots {
      margin-right: 0;
    }
    :deep(.el-form-item__content) {
      flex: 1;
      min-width: 0;
    }
    :deep(.el-input) {
      width: 60px;
    }
  }
  .other-container {
    width: 100%;
    font-size: 18px;
    .flex-start {
      display: flex;
      align-items: start;
      justify-content: space-between;
    }
    .block {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 30px;
      .label {
        min-width: 40px;
      }
      > svg {
        min-width: 38px;
      }
      .content {
        color: var(--color-text-primary);
      }
      :deep(.el-slider__bar) {
        background: var(--color-text-title);
      }
      .custom-slider {
        width: 240px;
        &:deep(.el-slider__button) {
          width: 24px;
          height: 24px;
          background-color: rgba(255, 255, 255, 0.2);
          background-image: url('@/assets/images/plot/thumb-icon.png');
          background-size: contain;
          border: none;
        }
      }
      :deep(.radio-button-group) {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        .radio-btn {
          border-radius: 5px;
          width: 120px;
          height: 40px;
          line-height: 40px;
          font-size: 14px;
          margin-left: 0;
          &.active,
          &:hover {
            background: var(--color-button-background-linear-tiffanyblue);
          }
        }
      }
    }
    .size-container {
      display: flex;
      justify-content: space-between;
      align-items: end;
      gap: 30px;
      .size-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-direction: column;
        .size {
          border: 1px solid var(--color-button-background-transparent);
          cursor: pointer;
          background: #181c24;
          &:hover,
          &.active {
            border-color: var(--color-text-title);
          }
          &.size-16-9 {
            width: 60px;
            height: 34px;
          }
          &.size-9-16 {
            width: 34px;
            height: 60px;
          }
          &.size-4-3 {
            width: 60px;
            height: 45px;
          }
          &.size-3-4 {
            width: 45px;
            height: 60px;
          }
        }
        .size-text {
          color: var(--color-text-primary);
        }
      }
    }
  }
}
.style-block {
  display: block;
  align-items: center;
  gap: 10px;
  margin-bottom: 30px;
  padding-left: 48px;
  .style-box {
    margin-top: 10px;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    .style-item {
      position: relative;
      overflow: hidden;
      width: 248px;
      height: 330px;
      background-size: cover;
      background-position: center;
      background-repeat: no-repeat;
      background-clip: padding-box;
      border: 2px solid;
      border-color: var(--color-text-transparent);
      border-radius: 5px;
      cursor: pointer;
      p {
        position: absolute;
        bottom: 0;
        padding-bottom: 10px;
        width: 100%;
        min-height: 30px;
        background: linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.9));
        text-align: center;
        text-shadow: 1px 2px 2px var(--color-text-black);
        color: var(--color-text-primary);
      }
      &:hover,
      &.active {
        border-color: var(--color-text-title);
        p {
          color: var(--color-text-title);
        }
      }
      .selected-btn {
        position: absolute;
        top: 10px;
        right: 10px;
      }
    }
  }
}
</style>
