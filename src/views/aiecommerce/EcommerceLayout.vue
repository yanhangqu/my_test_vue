<template>
  <div class="ecommerce-layout">
    <!-- 左侧操作面板 -->
    <div class="left-panel">
      <!-- 头部标签 -->
      <div class="tabs">
        <el-button
          type="primary"
          size="small"
          class="tab-btn"
          v-for="tab in tabs"
          :key="tab"
          :class="{ 'is-active': tabType === tab.key }"
          @click="changeTabType(tab.key)"
        >
          {{ tab.label }}
        </el-button>
      </div>
      <template v-if="tabType === 'ecommerce'">
        <div class="model-box">
          <div
            class="model-item"
            :class="{ 'is-active': selectedModelType === imageTab.key }"
            v-for="imageTab in imageTabs"
            :key="imageTab"
            @click="changeMode(imageTab.mode)"
          >
            {{ imageTab.label }}
          </div>
        </div>
        <!-- 恒星模板模特 -->
        <div class="template-box" v-if="selectedModelType === '0'">
          <div class="section">
            <span>换装设置</span>
            <div @click="onOuterChange">
              <BaseSelect1
                :modelValue="filterParams.typeId"
                placement="top-start"
                :options="filterParams.typeOptions"
                @change="onTypeChange"
              />
            </div>
          </div>
          <template v-if="filterParams.typeId === '1'">
            <div class="section gender">
              <div>
                <span>性别</span>
                <el-radio-group v-model="gender" size="medium" @change="onSelectChange">
                  <el-radio-button label="男" value="1">男</el-radio-button>
                  <el-radio-button label="女" value="2">女</el-radio-button>
                </el-radio-group>
              </div>
              <div class="reset-box" @click="resetFilter">
                <SvgIcon name="aiecommerce-refresh" />重置
              </div>
            </div>
            <div class="section">
              <span>年龄</span>
              <el-radio-group v-model="age" size="medium" @change="onSelectChange">
                <el-radio-button label="婴幼儿" value="1">婴幼儿</el-radio-button>
                <el-radio-button label="儿童" value="2">儿童</el-radio-button>
                <el-radio-button label="青年" value="3">青年</el-radio-button>
                <el-radio-button label="中年" value="4">中年</el-radio-button>
                <el-radio-button label="老年" value="5">老年</el-radio-button>
              </el-radio-group>
            </div>
            <div class="section">
              <span>服装风格</span>
              <el-radio-group v-model="clothStyle" size="medium" @change="onSelectChange">
                <el-radio-button label="休闲装" value="1">休闲装</el-radio-button>
                <el-radio-button label="正式装" value="2">正式装</el-radio-button>
                <!-- <el-radio-button label="内衣内裤" value="3">内衣内裤</el-radio-button> -->
                <el-radio-button label="居家装" value="6">居家装</el-radio-button>
                <el-radio-button label="运动装" value="4">运动装</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <!-- 替换商品选择 -->
          <ProductSelector
            v-if="filterParams.typeId === '2'"
            :products="products"
            :selectId="curScene"
            @select="onProductSelect"
          />

          <div class="section scene-section" v-if="filterParams.typeId === '3'">
            <span>替换场景选择</span>
            <el-radio-group v-model="curScene" size="medium" @change="onSceneChange">
              <el-radio-button
                v-for="scene in products"
                :key="scene"
                :label="scene.name"
                :value="scene.id"
                >{{ scene.name }}</el-radio-button
              >
            </el-radio-group>
          </div>

          <!-- 模特选择 -->
          <ModelSelector
            :models="models"
            @upload="onUploadModel"
            @select="onModelSelect"
            :selected="!curModelId ? selectedModels?.img : []"
            :selectId="curModelId"
            :hideUpload="filterParams.typeId === '2' || filterParams.typeId === '3'"
          />
          <!-- 服装上传 -->
          <ClothesUploader
            @upload="onUpload"
            @select="onClotheSelect"
            :isSuit="clotheType === 'suit'"
            :title="uploaderTitle"
            :selected="selectedClothes?.img"
            :typeId="filterParams.typeId"
          />

          <!-- 推荐服装 -->
          <RecommendList
            :items="recommendedClothes"
            :selectId="curClothId"
            @select="onRecommendSelect"
            v-if="filterParams.typeId === '1' || selectedModelType === '1'"
          />
        </div>

        <div v-else-if="selectedModelType === '1'" class="template-box">
          <div class="section scene-section">
            <span>模特形象描述</span>
            <textarea
              placeholder="请描述您想生成的模特形象，并上传相关物品图片（如衣服、裤子、鞋子、耳环等）。平台将根据您的描述与物品图，为您生成理想的展示图片。"
              class="idea-input"
              v-model="prompt"
            ></textarea>
          </div>
          <!-- 自定义上传区域 -->
          <ClothesUploader
            @upload="onUpload"
            @select="onClotheSelect"
            :title="uploaderTitle"
            :selected="selectedClothes?.img"
            :typeId="filterParams.typeId"
          />
          <!-- 推荐服装 -->
          <RecommendList :items="recommendedClothes" @select="onRecommendSelect" />
        </div>
      </template>
      <EcommerceVideo
        v-else
        :tabType="videoTabType"
        :description="videoDescription"
        :image="videoImage"
        :shareId="shareId"
        @change="changeVideoTabType"
        @blur="onVideoTextareaBlur"
        @select="onVideoPromptSelect"
        @upload="onVideoImgUpload"
      />

      <!-- 生成按钮 -->
      <div class="generate-box">
        <div class="select-box">
          <BaseSelect1
            v-if="tabType === 'ecommerce' && selectedModelType !== '0'"
            :modelValue="filterParams.aspectRatio"
            placement="top-start"
            :options="filterParams.sizeOptions"
            @change="filterParams.aspectRatio = $event"
          />
          <BaseSelect1
            v-if="tabType === 'video'"
            :modelValue="filterParams.aspectRatio"
            placement="top-start"
            :options="filterParams.videoSizeOptions"
            @change="filterParams.aspectRatio = $event"
          />
          <BaseSelect1
            v-if="tabType === 'ecommerce' && clotheType !== 'top'"
            :modelValue="filterParams.count"
            placement="top-start"
            :options="filterParams.countOptions"
            @change="filterParams.count = $event"
          />
          <BaseSelect1
            v-if="tabType === 'video' && videoTabType === 'SINGLE_IMAGE'"
            :modelValue="filterParams.videoDuration"
            placement="top-start"
            :options="filterParams.durationOptions"
            @change="filterParams.videoDuration = $event"
          />
          <BaseSelect1
            v-if="tabType === 'video' && videoTabType === 'MULTI_IMAGE'"
            :modelValue="filterParams.videoDuration"
            placement="top-start"
            :options="filterParams.multiImgsDurationOptions"
            @change="filterParams.videoDuration = $event"
          />
        </div>
        <el-button type="primary" @click="generate" class="btn generate-btn"
          ><span v-if="coin && tabType === 'video'"
            ><SvgIcon name="aimovie-star" />&nbsp;&nbsp;{{
              coin * durationsEnum[filterParams.videoDuration]
            }}&nbsp;&nbsp;</span
          ><span v-else-if="coin && tabType === 'ecommerce'">
            <SvgIcon name="aimovie-star" />&nbsp;&nbsp;
            {{ clotheType !== 'top' ? coin * filterParams.count : coin }}&nbsp;&nbsp;
          </span>
          生成</el-button
        >
      </div>
    </div>

    <!-- 右侧展示区 -->
    <div class="right-panel">
      <PreviewGrid
        :list="historyList"
        @refresh="handleRefresh"
        @share="onShare"
        @edit="onEdit"
        :showShareBtn="tabType === 'video'"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref, onUnmounted, watch } from 'vue'
import BaseSelect1 from '@/components/common/BaseSelect1.vue'
import ModelSelector from '@/components/ai-commerce/ModelSelector.vue'
import ProductSelector from '@/components/ai-commerce/ProductSelector.vue'
import ClothesUploader from '@/components/ai-commerce/ClothesUploader.vue'
import RecommendList from '@/components/ai-commerce/RecommendList.vue'
import PreviewGrid from '@/components/ai-commerce/PreviewGrid.vue'
import EcommerceVideo from '@/components/ai-commerce/EcommerceVideo.vue'
import { getCoin } from '@/api/movie'
import { useUserStore } from '@/store/user'
import { useRouter } from 'vue-router'
import {
  getTemplates,
  createChangeTask,
  getTaskList,
  getVideoTaskList,
  createVideoTask
} from '@/api/ecommerce'
interface Model {
  id: string
  img: string
  name: string
}

interface RecommendedClothing {
  img: string
}
const tabType = ref('ecommerce')
const tabs = ref([
  {
    key: 'ecommerce',
    label: 'AI换装'
  },
  {
    key: 'video',
    label: 'AI电商视频'
  }
])
const selectedModelType = ref('0')
const imageTabs = ref([
  {
    key: '0',
    label: '恒星模板模特',
    mode: '1'
  },
  {
    key: '1',
    label: '自定义',
    mode: '4'
  }
])
const changeTabType = (type: string) => {
  tabType.value = type
  historyList.value = []
  selectedClothes.value = { id: '', img: [] }
  filterParams.value.aspectRatio = '16:9'
  if (tabType.value === 'ecommerce') {
    getChangeList()
    clotheTypeByCoin(clotheType.value)
  } else if (tabType.value === 'video') {
    // 重置视频相关参数
    videoTabType.value = 'SINGLE_IMAGE'
    filterParams.value.videoDuration = filterParams.value.durationOptions[0].value
    getVideoList()
  }
}
const changeMode = (typeId: string) => {
  recommendedClothes.value = []
  selectedClothes.value = { id: '', img: [] }
  if (typeId === '1') {
    selectedModelType.value = '0'
    getRecommendedClothes()
    uploaderTitle.value = '服装上传'
    // 切换到恒星模板模特时，主动调用 clotheTypeByCoin
    clotheTypeByCoin(clotheType.value)
  } else {
    selectedModelType.value = '1'
    getRecommendedClothes()
    uploaderTitle.value = '物品上传'
    selectedProduct.value = null
  }
  filterParams.value.typeId = typeId
}

const gender = ref('1')
const age = ref('3')
const clothStyle = ref('2')
const curScene = ref('')
const durationsEnum = {
  DURATION_5S: 5,
  DURATION_10S: 10,
  DURATION_4S: 4,
  DURATION_8S: 8,
  DURATION_12S: 12
}
const filterParams = ref({
  typeId: '1',
  typeOptions: [
    {
      label: '穿衣图',
      value: '1'
    },
    {
      label: '穿戴图',
      value: '2'
    },
    {
      label: '商品图',
      value: '3'
    }
  ],
  aspectRatio: '16:9',
  sizeOptions: [
    {
      label: '16:9',
      value: '16:9'
    },
    {
      label: '9:16',
      value: '9:16'
    },
    {
      label: '4:3',
      value: '4:3'
    },
    {
      label: '3:4',
      value: '3:4'
    },
    {
      label: '1:1',
      value: '1:1'
    }
  ],
  videoSizeOptions: [
    {
      label: '16:9',
      value: '16:9'
    },
    {
      label: '9:16',
      value: '9:16'
    }
  ],
  count: '1',
  countOptions: [
    {
      label: '1个',
      value: '1'
    },
    {
      label: '2个',
      value: '2'
    },
    {
      label: '3个',
      value: '3'
    },
    {
      label: '4个',
      value: '4'
    }
  ],
  videoDuration: 'DURATION_4S',
  durationOptions: [
    {
      label: '4s',
      value: 'DURATION_4S'
    },
    {
      label: '8s',
      value: 'DURATION_8S'
    },
    {
      label: '12s',
      value: 'DURATION_12S'
    }
  ],
  multiImgsDurationOptions: [
    {
      label: '5s',
      value: 'DURATION_5S'
    },
    {
      label: '10s',
      value: 'DURATION_10S'
    }
  ]
})

const uploaderTitle = ref('服装上传')
const selectedClothes = ref({ id: '', img: [] })
const selectedModels = ref({ id: '', img: [] })
let isEdit = false
const onOuterChange = () => {
  isEdit = false
}
const onTypeChange = event => {
  filterParams.value.typeId = event
  models.value = []
  recommendedClothes.value = []
  if (!isEdit) {
    curScene.value = ''
    selectedClothes.value = { id: '', img: [] }
  }
  switch (event) {
    case '1':
      getModels()
      getRecommendedClothes()
      uploaderTitle.value = '服装上传'
      // 切换到穿衣图时，主动调用 clotheTypeByCoin
      if (clotheType.value === 'top') {
        clotheTypeByCoin('top')
      }
      break
    case '2':
      getProducts()
      uploaderTitle.value = '商品图上传'
      break
    case '3':
      getProducts()
      uploaderTitle.value = '商品图上传'
      break
    case '4':
      uploaderTitle.value = '物品上传'
      break
  }
}

const typeEnum = new Map([
  [1, '穿衣图模特'],
  [2, '穿戴图模特'],
  [3, '商品图模特'],
  [4, '连体衣推荐'],
  [5, '上下装推荐']
])

const models: Model[] = ref([])
const curModelId = ref('')
const recommendedClothes: RecommendedClothing[] = ref([])
const curClothId = ref('')
const clotheType = ref('top')
const getModels = async (parentId?: String) => {
  const params = {
    parentId: parentId ?? 0,
    type: parseInt(filterParams.value.typeId)
  }
  if (parseInt(filterParams.value.typeId) === 1) {
    params.gender = gender.value
    params.age = age.value
    params.style = clothStyle.value
    params.clothingStyle = clotheType.value === 'suit' ? 2 : 1
  }
  models.value = []
  const { info } = await getTemplates(params)
  models.value = info.map(item => {
    return {
      id: item.id,
      img: item.cover
    }
  })
}
const getRecommendedClothes = async () => {
  const params = {
    parentId: 0,
    type: selectedModelType.value === '1' ? 6 : clotheType.value === 'suit' ? 4 : 5
  }
  if (selectedModelType.value !== '1') {
    params.gender = gender.value
    params.age = age.value
    params.style = clothStyle.value
    params.clothingStyle = clotheType.value === 'suit' ? 2 : 1
  }
  const { info } = await getTemplates(params)
  // 将info的每一项根据coverMain和coverSecondary组成两个数组
  recommendedClothes.value = info.map(item => {
    return {
      id: item.id,
      img: item.coverSecondary ? [item.coverMain, item.coverSecondary] : [item.coverMain]
    }
  })
}
const products: Model[] = ref([])
const getProducts = async () => {
  const params = {
    parentId: 0,
    type: parseInt(filterParams.value.typeId)
  }
  const { info } = await getTemplates(params)
  products.value = info.map(item => {
    return {
      id: item.id,
      img: item.cover,
      name: item.title
    }
  })
  if (!curScene.value) {
    curScene.value = info[0].id
    // 默认选择第一个商品
    onProductSelect(products.value[0])
  }
}
const historyList = ref([])
const handleRefresh = () => {
  if (tabType.value === 'video') {
    getVideoList()
  } else {
    getChangeList()
  }
}
const getChangeList = async () => {
  const { info } = await getTaskList({ page: 1, pageSize: 100 })
  startPolling(info.records, 'image')
  historyList.value = info.records
}
const shareId = ref('')
const videoTabType = ref('SINGLE_IMAGE')
const videoDescription = ref('')
const videoImage = ref('')
const changeVideoTabType = (type: string) => {
  videoTabType.value = type
  filterParams.value.videoDuration =
    type === 'MULTI_IMAGE'
      ? filterParams.value.multiImgsDurationOptions[0].value
      : filterParams.value.durationOptions[0].value
}
const coin = ref(0)
watch(
  tabType,
  async val => {
    if (val === 'video') {
      if (videoTabType.value === 'MULTI_IMAGE') {
        const { info } = await getCoin({ type: 17 })
        coin.value = info
      } else if (videoTabType.value === 'SINGLE_IMAGE') {
        const { info } = await getCoin({ type: 11 })
        coin.value = info
      }
    } else {
      clotheTypeByCoin(clotheType.value)
    }
  },
  { immediate: true }
)
watch(videoTabType, async val => {
  if (val === 'MULTI_IMAGE') {
    const { info } = await getCoin({ type: 17 })
    coin.value = info
  } else {
    const { info } = await getCoin({ type: 11 })
    coin.value = info
  }
})
watch(
  () => filterParams.value.typeId,
  async val => {
    if (val === '4') return

    if (val === '1') {
      clotheTypeByCoin(clotheType.value)
    } else {
      clotheTypeByCoin('18')
    }
    //const { info } = await getCoin({ type: 18 })
    //coin.value = info
  }
)
watch(selectedModelType, async val => {
  if (val === '1') {
    const { info } = await getCoin({ type: 20 })
    coin.value = info
  }
})
// 监听 clotheType 的变化
watch(
  () => clotheType.value,
  async newVal => {
    await clotheTypeByCoin(newVal) // 调用异步函数
  }
)
async function clotheTypeByCoin(newVal: string) {
  let type = 18 // 默认 type
  console.log(newVal)
  switch (newVal) {
    case 'top':
      type = 21 // 上下装
      filterParams.value.count = '1'
      break
    case 'suit':
      type = 18 // 连体装
      break
    default:
      type = 18 // 兜底逻辑
  }

  const { info } = await getCoin({ type })
  coin.value = info
}

const onShare = id => {
  shareId.value = id
}
const onEdit = item => {
  isEdit = true
  console.log(item)
  // AI电商视频
  if (item.type === 'video') {
    const { aspectRatio, taskType, durationEnum, prompt, refImg } = item
    videoTabType.value = taskType === 'CARTOON' ? 'SINGLE_IMAGE' : 'MULTI_IMAGE'
    filterParams.value.aspectRatio = aspectRatio
    filterParams.value.videoDuration = durationEnum
    videoDescription.value = prompt
    videoImage.value = refImg
  } else {
    //  AI换装
    const {
      aspectRatio,
      type,
      number,
      custom,
      age: ageVal,
      gender: genderVal,
      style: styleVal,
      clothingId,
      clothingMain,
      clothingAtt,
      prompt: promptVal,
      referId,
      referCover,
      sceneId,
      clothingStyle
    } = item
    selectedModelType.value = custom + ''
    filterParams.value.typeId = type + ''
    filterParams.value.aspectRatio = aspectRatio
    filterParams.value.count = number + ''
    age.value = ageVal + ''
    gender.value = genderVal + ''
    clothStyle.value = styleVal + ''
    selectedClothes.value.img = [clothingMain, clothingAtt]
    prompt.value = promptVal
    curScene.value = sceneId
    curClothId.value = clothingId
    if (sceneId) {
      onProductSelect({ id: curScene.value })
    }
    selectedModels.value.id = referId
    if (referId) {
      curModelId.value = referId
    }
    selectedModels.value.img = [referCover]
    clotheType.value = clothingStyle === 2 ? 'suit' : ''
    if (!sceneId) {
      getModels()
      getRecommendedClothes()
    }
  }
}
// 遍历info,如果内部的content数组中的status等于1则一直轮询
const checkStatus = info => {
  return (
    (info &&
      info.some(
        item =>
          item?.content &&
          Array.isArray(item?.content) &&
          item?.content.some(contentItem => contentItem.status === 1)
      )) ||
    (info &&
      info.some(
        item1 =>
          item1?.results &&
          Array.isArray(item1?.results) &&
          item1?.results.some(contentItem1 => contentItem1.status === 1)
      ))
  )
}
let pollingInterval = null as any
const startPolling = async (info, type) => {
  if (pollingInterval) {
    clearInterval(pollingInterval)
  }
  if (checkStatus(info)) {
    pollingInterval = setInterval(async () => {
      try {
        let newInfo
        if (type === 'video') {
          const { info } = await getVideoTaskList()
          newInfo = info
        } else if (type === 'image') {
          const { info } = await getTaskList({ page: 1, pageSize: 100 })
          newInfo = info.records
        }
        historyList.value = newInfo
        if (!checkStatus(newInfo)) {
          clearInterval(pollingInterval)
          pollingInterval = null
        }
      } catch (error) {
        console.error('轮询请求失败:', error)
        clearInterval(pollingInterval)
        pollingInterval = null
      }
    }, 3000)
  }
}

// 组件卸载时清理轮询
onUnmounted(() => {
  if (pollingInterval) {
    clearInterval(pollingInterval)
    pollingInterval = null
  }
})
const getVideoList = async () => {
  const { info } = await getVideoTaskList()
  startPolling(info, 'video')
  historyList.value = info
}
const onSelectChange = () => {
  getModels()
  getRecommendedClothes()
}
const resetFilter = () => {
  gender.value = '1'
  age.value = '3'
  clothStyle.value = '2'
  getModels()
  getRecommendedClothes()
}
onMounted(() => {
  getModels()
  getRecommendedClothes()
  getChangeList()
  // 初始化时主动调用一次 clotheTypeByCoin，确保默认状态下的 coin 正确
  clotheTypeByCoin('top')
})

// const selectedModel = ref({})
const onModelSelect = (model: Model) => {
  // selectedModel.value = model
  selectedModels.value.id = model.id
  selectedModels.value.img = [model.img]
  console.log('Selected model:', model)
}
const onClotheSelect = (type: string) => {
  selectedClothes.value = { id: '', img: [] }
  clotheType.value = type
  getModels()
  getRecommendedClothes()
}
const onSceneChange = val => {
  const model = products.value.find(item => item.id === val)
  onProductSelect(model)
}
const selectedProduct = ref<Model | null>(null)
const onProductSelect = (model: Model) => {
  selectedProduct.value = model
  getModels(model.id)
  curScene.value = model.id
  console.log('Selected product:', model)
}

const onUploadModel = (url: string, id?: string) => {
  curModelId.value = ''
  selectedModels.value.img = [url]
  selectedModels.value.id = id
}

const onUpload = (type: 'top' | 'bottom' | 'suit' | 'product', url: string, id?: string) => {
  if (selectedClothes.value) {
    selectedClothes.value.img[type === 'bottom' ? 1 : 0] = url
    if (id) selectedClothes.value.id = id
  }
  console.log(`Uploading ${type}`)
}

const onRecommendSelect = (item: RecommendedClothing) => {
  console.log('Selected recommend:', item)
  selectedClothes.value = {
    id: item.id,
    img: [item.img[0], item.img[1]]
  }
}

const prompt = ref('')
const videoPrompt = ref('')
const onVideoTextareaBlur = (textValue: string) => {
  videoPrompt.value = textValue
}
const onVideoPromptSelect = (prompt: string) => {
  videoPrompt.value = prompt
}
const onVideoImgUpload = (url: string) => {
  selectedClothes.value.img = [url]
}
const userStore = useUserStore()
const router = useRouter()
const generate = async () => {
  if (!userStore.token) {
    router.push({ name: 'Login' })
    return
  }
  selectedClothes.value.img
  if (tabType.value === 'video') {
    const params = {
      taskType: videoTabType.value === 'MULTI_IMAGE' ? 'AIVIDEO' : 'CARTOON',
      aspectRatio: filterParams.value.aspectRatio,
      refImg: selectedClothes.value.img[0],
      prompt: videoPrompt.value,
      videoDuration: filterParams.value.videoDuration
    }
    await createVideoTask(params)
    handleRefresh()
    return
  }
  const params = {
    custom: selectedModelType.value === '1' ? 1 : 0,
    type: parseInt(filterParams.value.typeId),
    gender: gender.value,
    age: age.value,
    style: clothStyle.value,
    sceneId: filterParams.value.typeId !== '1' ? selectedProduct.value?.id : '',
    clothingStyle: clotheType.value === 'suit' ? 2 : 1,
    referCover: selectedModels.value?.img[0],
    referId: selectedModels.value?.id,
    clothingId: selectedClothes.value.id,
    clothingMain: selectedClothes.value.img[0],
    clothingAtt: selectedClothes.value.img[1],
    number: parseInt(filterParams.value.count),
    aspectRatio: filterParams.value.aspectRatio,
    prompt: prompt.value
  }
  await createChangeTask(params)
  // 右侧Priview组件，轮询接口，获取结果
  handleRefresh()
}
</script>

<style scoped lang="scss">
.ecommerce-layout {
  display: flex;
  height: 100vh;
  background-color: #0a0a0a;
  color: white;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.tabs {
  background: #333333;
  display: flex;
  align-items: center;
  border-radius: 10px;
  height: 50px;
  .tab-btn {
    width: 275px;
    height: 44px;
    opacity: 1;
    border-radius: 10px;
    background: none;
    color: #ffffff;
    &.is-active,
    &:hover {
      color: #000;
      background: linear-gradient(90deg, #009efd 0%, #2af598 100%);
    }
  }
}

.model-box {
  padding: 12px 0;
  display: flex;
  gap: 40px;
  > div {
    padding: 0 12px;
    height: 34px;
    line-height: 34px;
    border-radius: 6px;
    cursor: pointer;
    &.is-active,
    &:hover {
      background: var(--color-button-background-transparent);
    }
  }
}

.left-panel {
  width: 570px;
  padding: 20px;
  margin-bottom: 12px;
  background: #121212;
  border-right: 1px solid #222;
  overflow: hidden;
}

.right-panel {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background: #0a0a0a;
}

.template-box {
  overflow: auto;
  height: calc(100% - 160px);
}
.section {
  margin-bottom: 20px;
  display: flex;
  gap: 20px;
  align-items: center;
  &.gender {
    justify-content: space-between;
    > div {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      &.reset-box {
        cursor: pointer;
        gap: 6px;
        &:hover {
          opacity: 0.8;
        }
        svg {
          margin-top: -2px;
        }
      }
    }
  }
  :deep(.base-select1) {
    min-width: 130px;
    .el-select__wrapper {
      height: 30px;
      font-size: 14px;
    }
  }
  .idea-input {
    width: 100%;
    height: 260px;
    padding: 20px;
    border-radius: 8px;
    margin-top: 12px;
    border: none;
    background: var(--color-button-background-transparent);
    font-size: 16px;
    resize: none;
    outline: none;
    transition: all 0.3s ease;
    color: #fff;
    &::placeholder {
      color: #87929c;
    }
  }
}
.scene-section {
  display: block;
}

.label {
  display: block;
  margin-bottom: 8px;
  font-size: 12px;
  color: #999;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

// 输入框样式
.el-input {
  width: 100%;
  background: #222;
  border: 1px solid #333;
  border-radius: 6px;
  color: white;
  font-size: 14px;

  .el-input__inner {
    background: #222;
    color: white;
    border: none;
    padding: 8px 12px;
  }

  &:hover {
    border-color: #444;
  }
}

// 单选按钮组
.el-radio-group {
  display: flex;
  gap: 10px;
  margin-top: 5px;
}

.el-radio {
  font-size: 14px;
  color: #ccc;
  cursor: pointer;

  &.is-checked {
    color: #00bfff;
  }

  .el-radio__label {
    padding: 0;
  }
}

// 模特选择卡片
.model-item {
  min-width: 70px;
  text-align: center;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition:
    transform 0.2s,
    box-shadow 0.2s;
  padding: 5px;

  &:hover {
    transform: scale(1.05);
    box-shadow: 0 4px 12px rgba(0, 180, 255, 0.3);
  }

  img {
    width: 70px;
    height: 100px;
    object-fit: cover;
    border-radius: 6px;
  }

  p {
    font-size: 12px;
    margin-top: 5px;
    color: #ccc;
  }
}

// 上传区域
.upload-area {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.upload-btn {
  flex: 1;
  padding: 20px;
  background: #1e1e1e;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  transition:
    background 0.2s,
    transform 0.1s;
  border: 1px dashed #444;

  &:hover {
    background: #2d2d2d;
    transform: translateY(-2px);
  }

  i {
    font-size: 20px;
    color: #00bfff;
    margin-bottom: 5px;
  }

  p {
    color: #ccc;
    font-size: 14px;
  }
}

// 生成按钮
.generate-box {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  .select-box {
    display: flex;
    gap: 10px;
    :deep(.base-select1) {
      min-width: 90px;
      .el-select__wrapper {
        height: 40px;
      }
    }
  }
  .generate-btn {
    max-width: 120px;
    background: linear-gradient(90deg, #2af598 0%, #009efd 100%);
    svg {
      margin-top: -4px;
    }
  }
}

// 右侧展示区
.right-panel {
}
</style>
