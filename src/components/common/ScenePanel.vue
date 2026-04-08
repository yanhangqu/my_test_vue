<!-- ScenePanel.vue -->
<template>
  <div
    class="scene-panel"
    :class="{ 'is-selected': isEdit }"
    @mouseenter="showHandleBtn = true"
    @mouseleave="onMouseLeave"
    @click="handlePanelClick"
    ref="scenePanelRef"
  >
    <div class="add-btn-container" v-if="showHandleBtn" @click="addItem(element, index)">
      <div class="add-btn">
        <span>＋</span>
      </div>
    </div>
    <div class="custom-card" :id="sceneId">
      <!--场景卡片-->
      <div
        v-if="!hideShotInput"
        v-for="(input, index) in inputs.slice(0, 1)"
        :key="index"
        class="input-row flex-center"
        :class="{ 'dashed-border': index === 0 }"
      >
        <span class="input-label" v-if="index !== 0">{{ input.label }}</span>
        <span class="input-label" v-if="index === 0">{{ sceneTitleLabel }}</span>
        <span v-show="!isEdit" class="card-input"
          ><span v-if="input.value">{{ input.value }}</span>
          <span v-else class="placeholder">请输入{{ input.label }}</span></span
        >
        <el-input
          type="textarea"
          v-model="input.value"
          v-show="isEdit"
          :autosize="{ minRows: 1 }"
          :placeholder="`请输入${input.label}`"
          class="card-input"
          :ref="setInputRef(`inputRef-${sceneId}-${index}`)"
          @input="onInput(index)"
          @mouseup="handleTextSelect($event, sceneId, index, '', input.key)"
          @keyup="handleTextSelect($event, sceneId, index, '', input.key)"
          @blur="hideButtons"
        />
        <div
          v-if="showSelectionButtons"
          class="smart-buttons"
          :style="{ top: selectionTop + 'px', left: selectionLeft + 'px' }"
        >
          <el-button size="small" @click="handleSmartModify">智能修饰</el-button>
          <el-button size="small" @click="handleSmartExpand">智能扩写</el-button>
          <el-button size="small" @click="handleSmartShorten">智能缩写</el-button>
        </div>
        <div class="handle-container flex-center" v-if="index === 0 && showHandleBtn">
          <div class="shot-input flex-center" v-show="!hideShotInput">
            <span>生成</span>
            <el-input
              v-model="localSceneData[sceneData.length - 2].value"
              style="width: 40px; height: 28px"
              placeholder="0"
              @input="onInput(index)"
            />
            <span>个分镜</span>
          </div>
          <div class="icon edit-icon" @click.stop="editItem(inputs)"></div>
          <div class="icon copy-icon" @click.stop="copyItem(inputs)"></div>
          <div class="icon delete-icon" @click.stop="deleteItem(inputs)"></div>
        </div>
      </div>
      <div class="scene-box" v-if="!hideShotInput">
        <div
          v-if="!hideShotInput"
          v-for="(input, index) in inputs.slice(1, inputs.length)"
          :key="index"
          class="input-row flex-center"
        >
          <span class="input-label">{{ input.label }}</span>
          <span v-show="!isEdit" class="card-input"
            ><span v-if="input.value">{{ input.value }}</span>
            <span v-else class="placeholder">请输入{{ input.label }}</span></span
          >
          <el-input
            type="textarea"
            v-model="input.value"
            v-show="isEdit"
            :autosize="{ minRows: 1 }"
            :placeholder="`请输入${input.label}`"
            class="card-input"
            :ref="setInputRef(`inputRef-${sceneId}-${index}`)"
            @input="onInput(index)"
            @mouseup="handleTextSelect($event, sceneId, index, '', input.key)"
            @keyup="handleTextSelect($event, sceneId, index, '', input.key)"
            @blur="hideButtons"
          />
          <div
            v-if="showSelectionButtons"
            class="smart-buttons"
            :style="{ top: selectionTop + 'px', left: selectionLeft + 'px' }"
          >
            <el-button size="small" @click="handleSmartModify">智能修饰</el-button>
            <el-button size="small" @click="handleSmartExpand">智能扩写</el-button>
            <el-button size="small" @click="handleSmartShorten">智能缩写</el-button>
          </div>
        </div>
      </div>
      <div class="shot-box" v-if="hideShotInput">
        <!--分镜卡片1-->
        <div
          v-if="hideShotInput"
          v-for="(input, index) in inputs?.slice(0, 1)"
          :key="index"
          class="input-row flex-center"
          :class="{ 'dashed-border': index === 0 }"
        >
          <span class="input-label" v-if="index !== 0 && input.label">{{ input.label }}</span>
          <span class="input-label" v-if="index === 0">{{ sceneTitleLabel }}</span>
          <span v-show="!isEdit" class="card-input"
            ><span v-if="input.value">{{ input.value }}</span>
            <span v-else class="placeholder">请输入{{ input.label }}</span></span
          >
          <el-input
            type="textarea"
            v-model="input.value"
            v-show="isEdit"
            :autosize="{ minRows: 1 }"
            :placeholder="`请输入${input.label}`"
            class="card-input"
            maxlength="15"
            @input="onInput(index)"
          />
          <div class="handle-container flex-center" v-if="index === 0 && showHandleBtn">
            <div class="shot-input flex-center" v-show="!hideShotInput">
              <span>生成</span>
              <el-input
                v-model="shotNum"
                style="width: 40px; height: 28px"
                placeholder="0"
                @input="onInput(index)"
              />
              <span>个分镜</span>
            </div>
            <div class="icon edit-icon" @click.stop="editItem(inputs)"></div>
            <div class="icon copy-icon" @click.stop="copyItem(inputs)"></div>
            <div class="icon delete-icon" @click.stop="deleteItem(inputs)"></div>
          </div>
        </div>
        <div class="shot-content-box">
          <div class="shot-image-container" v-if="hideShotInput">
            <div class="shot-image">
              <img
                :src="shotItem?.imageSelected?.url"
                class="shot-image-main"
                v-if="shotItem?.imageSelected?.url"
              />
              <div class="shot-image-main" v-else>暂无图片</div>
              <div class="shot-image-box">
                <div class="title">生成记录</div>
                <div class="images">
                  <div
                    v-for="(imageItem, imageIndex) in shotItem?.images"
                    :key="imageIndex"
                    class="shot-image-wrapper"
                    @click.stop="setMainImage(imageItem)"
                  >
                    <div v-if="imageItem.status === 1" class="loading-container">
                      <div class="loading-spinner"></div>
                      <div class="loading-text">生成中...</div>
                    </div>
                    <div v-else-if="imageItem.status === 3" class="loading-container">
                      <div class="loading-text">{{ imageItem.errorMsg }}</div>
                    </div>
                    <div v-else class="img-box">
                      <div class="img-operate">
                        <SvgIcon
                          class="enlarge-btn"
                          name="common-enlarge"
                          @click.stop="handleEnlarge(imageItem.url)"
                          v-if="imageItem.url"
                        />
                        <SvgIcon
                          class="download-btn"
                          name="common-download"
                          @click.stop="handleDownload(imageItem.url)"
                          v-if="imageItem.url"
                        />
                      </div>
                      <img :src="imageItem.url" class="shot-image-item" />
                    </div>
                  </div>
                  <div class="shot-image-wrapper">
                    <el-upload
                      :show-file-list="false"
                      :auto-upload="false"
                      :accept="accept"
                      @change="onChange"
                      @click.stop
                      style="width: 100%; height: 100%"
                    >
                      <div class="img-box">
                        <img
                          v-if="previewUrl"
                          :src="previewUrl"
                          alt="preview"
                          class="shot-image-item"
                        />
                        <template v-else class="shot-image-item">
                          <SvgIcon name="aimovie-shot" class="shot-icon" />
                          <div>上传分镜</div>
                        </template>
                      </div>
                    </el-upload>
                  </div>
                </div>
              </div>
            </div>
            <div class="filter-box" @click.stop="">
              <div class="style-btn" @click="openStyleModal">
                {{
                  selectedStyleName ||
                  shotItem?.styleName ||
                  shotItem?.imageSelected?.style?.styleName ||
                  '风格'
                }}
              </div>
              <BaseSelect1
                :modelValue="filterParams.aspectRatio"
                placement="top-start"
                :options="filterParams.sizeOptions"
                @change="filterParams.aspectRatio = $event"
              />
              <BaseSelect1
                :modelValue="filterParams.count"
                placement="top-start"
                :options="filterParams.countOptions"
                @change="filterParams.count = $event"
              />
              <el-button class="btn shot-btn" type="primary" @click.stop="generateImage"
                ><SvgIcon name="aimovie-star" />&nbsp;&nbsp;{{
                  2 * filterParams.count
                }}&nbsp;&nbsp;生成首帧</el-button
              >
            </div>
          </div>
          <div class="shot-text-container">
            <!--分镜卡片2，角色和地点-->
            <div v-if="hideShotInput" class="input-row flex-center shot-setting">
              <template v-for="(input, index) in inputs?.slice(1, 4)" :key="index">
                <span class="input-label" v-if="input.label">{{ input.label }}</span>
                <span v-show="!isEdit" class="card-input"
                  ><span
                    v-if="
                      input.value &&
                      input.label !== '角色' &&
                      input.label !== '地点' &&
                      input.label !== '方位'
                    "
                    >{{ input.value }}</span
                  >
                  <span
                    v-else-if="
                      input.value &&
                      (input.label === '角色' || input.label === '地点' || input.label === '方位')
                    "
                    >{{ input.valueName }}</span
                  >
                  <span v-else class="placeholder">{{ input.label }}</span></span
                >
                <el-input
                  type="textarea"
                  v-if="
                    input.label !== '角色' &&
                    input.label !== '地点' &&
                    input.label !== '方位' &&
                    ((route.path.includes('aianime') && input.label !== '时长') ||
                      route.path.includes('aimovie'))
                  "
                  v-model="input.value"
                  v-show="isEdit"
                  :autosize="{ minRows: 1, maxRows: 1 }"
                  :placeholder="`${input.label}`"
                  class="card-input"
                  :ref="setInputRef(`inputRef-${sceneId}-${index}`)"
                  @input="onInput(index + 1)"
                  @mouseup="handleTextSelect($event, sceneId, index, 'shot', input.key)"
                  @keyup="handleTextSelect($event, sceneId, index, 'shot', input.key)"
                  @blur="hideButtons"
                />
                <div
                  v-if="showSelectionButtons"
                  class="smart-buttons"
                  :style="{ top: selectionTop + 'px', left: selectionLeft + 'px' }"
                >
                  <el-button size="small" @click="handleSmartModify">智能修饰</el-button>
                  <el-button size="small" @click="handleSmartExpand">智能扩写</el-button>
                  <el-button size="small" @click="handleSmartShorten">智能缩写</el-button>
                </div>
                <el-select
                  v-if="
                    input.label === '角色' ||
                    input.label === '地点' ||
                    input.label === '方位' ||
                    (input.label === '时长' && route.path.includes('aianime'))
                  "
                  :multiple="input.label === '角色'"
                  v-model="input.value"
                  v-show="isEdit"
                  :placeholder="`${input.label}`"
                  class="card-input"
                  @change="onInput(index + 1)"
                >
                  <el-option
                    v-for="(option, index) in input.options"
                    :key="index"
                    :label="option.label"
                    :value="option.value"
                  ></el-option>
                </el-select>
              </template>
            </div>
            <!--分镜卡片,景别、时长、视角-->
            <div v-if="hideShotInput" class="input-row flex-center shot-setting">
              <template v-for="(input, index) in inputs?.slice(4, 4)" :key="index">
                <span class="input-label" v-if="input.label">{{ input.label }}</span>
                <span v-show="!isEdit" class="card-input"
                  ><span
                    v-if="
                      input.value &&
                      input.label !== '角色' &&
                      input.label !== '地点' &&
                      input.label !== '方位'
                    "
                    >{{ input.value }}</span
                  >
                  <span
                    v-else-if="
                      input.value &&
                      (input.label === '角色' || input.label === '地点' || input.label !== '方位')
                    "
                    >{{ input.valueName }}</span
                  >
                  <span v-else class="placeholder">{{ input.label }}</span></span
                >
                <el-input
                  type="textarea"
                  v-if="
                    input.label !== '角色' &&
                    input.label !== '地点' &&
                    input.label !== '方位' &&
                    ((route.path.includes('aianime') && input.label !== '时长') ||
                      route.path.includes('aimovie'))
                  "
                  v-model="input.value"
                  v-show="isEdit"
                  :autosize="{ minRows: 1, maxRows: 1 }"
                  :placeholder="`${input.label}`"
                  class="card-input"
                  :ref="setInputRef(`inputRef-${sceneId}-${index}`)"
                  @input="onInput(index + 1)"
                  @mouseup="handleTextSelect($event, sceneId, index, 'shot', input.key)"
                  @keyup="handleTextSelect($event, sceneId, index, 'shot', input.key)"
                  @blur="hideButtons"
                />
                <div
                  v-if="showSelectionButtons"
                  class="smart-buttons"
                  :style="{ top: selectionTop + 'px', left: selectionLeft + 'px' }"
                >
                  <el-button size="small" @click="handleSmartModify">智能修饰</el-button>
                  <el-button size="small" @click="handleSmartExpand">智能扩写</el-button>
                  <el-button size="small" @click="handleSmartShorten">智能缩写</el-button>
                </div>
                <el-select
                  v-if="
                    input.label === '角色' ||
                    input.label === '地点' ||
                    input.label === '方位' ||
                    (input.label === '时长' && route.path.includes('aianime'))
                  "
                  :multiple="input.label === '角色'"
                  v-model="input.value"
                  v-show="isEdit"
                  :placeholder="`${input.label}`"
                  class="card-input"
                  @change="onInput(index + 1)"
                >
                  <el-option
                    v-for="(option, index) in input.options"
                    :key="index"
                    :label="option.label"
                    :value="option.value"
                  ></el-option>
                </el-select>
              </template>
            </div>
            <!--分镜卡片3-->
            <div
              v-if="hideShotInput"
              v-for="(input, index) in inputs?.slice(4, inputs.length)"
              :key="index"
              class="input-row flex-center"
            >
              <span class="input-label" v-if="input.label">{{ input.label }}</span>
              <span v-show="!isEdit" class="card-input"
                ><span v-if="input.value">{{ input.value }}</span>
                <span v-else class="placeholder">请输入{{ input.label }}</span></span
              >
              <el-input
                type="textarea"
                v-model="input.value"
                v-show="isEdit"
                :autosize="{ minRows: 1 }"
                :placeholder="`请输入${input.label}`"
                class="card-input"
                :ref="setInputRef(`inputRef-${sceneId}-${index}`)"
                @input="onInput(index + 5)"
                @mouseup="handleTextSelect($event, sceneId, index, 'shot', input.key)"
                @keyup="handleTextSelect($event, sceneId, index, 'shot', input.key)"
                @blur="hideButtons"
              />

              <div
                v-if="showSelectionButtons"
                class="smart-buttons"
                :style="{ top: selectionTop + 'px', left: selectionLeft + 'px' }"
              >
                <el-button size="small" @click="handleSmartModify">智能修饰</el-button>
                <el-button size="small" @click="handleSmartExpand">智能扩写</el-button>
                <el-button size="small" @click="handleSmartShorten">智能缩写</el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <RoleStyle
      @style-selected="handleStyleSelected"
      @closeDialog="handleCloseDialog"
      :styleId="curStyleId"
      :isStyleModalOpen="isStyleModalOpen"
    />
    <MediaModal
      :visible="modalVisible"
      :media-url="currentMediaUrl"
      :media-type="mediaType"
      @close="closeMediaModal"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onUnmounted, onMounted, watch } from 'vue'
import BaseSelect1 from '@/components/common/BaseSelect1.vue'
import { generateSingleShotImages, getSingleShotImages } from '@/api/shot'
import { updateShot, uploadShotImage } from '@/api/movie'
import { useRoute } from 'vue-router'
import RoleStyle from '@/components/ai-movie/RoleStyle.vue'
import MediaModal from '@/components/ai-commerce/MediaModal.vue'
import SvgIcon from '../SvgIcon.vue'
import { ElMessage } from 'element-plus'
const accept = 'image/jpeg,image/png'
const previewUrl = ref('')
type FileLike = File | null
const fileRef = ref<FileLike>(null)
const onChange = async (param: { raw: File }) => {
  const file = param?.raw ?? null
  fileRef.value = file
  if (file) {
    try {
      const { info } = await uploadShotImage({
        id: props.shotItem?.id,
        imageFile: file
      })
      // previewUrl.value = info
      setMainImage(info)
      props.shotItem.images.push(info)
      ElMessage.success('图片上传成功')
    } catch (error) {
      ElMessage.error('图片上传失败')
    }
  }
}
const isStyleModalOpen = ref(false)
const openStyleModal = () => {
  isStyleModalOpen.value = true
}
const handleCloseDialog = () => {
  isStyleModalOpen.value = false
}
const selectedStyleName = ref('')
const curStyleId = ref(null)
const handleStyleSelected = (id: number, name: string) => {
  curStyleId.value = id
  selectedStyleName.value = name
}
// Selection tracking
const activeTextarea = ref('')
const showSelectionButtons = ref(false)
const selectionTop = ref(0)
const selectionLeft = ref(0)
const selectedTextInfo = ref({
  start: 0,
  end: 0,
  selectedIndex: 0,
  textareaName: '' // 用于标识是哪个textarea
})
// 计算按钮位置
const calculateButtonPosition = (textarea: HTMLTextAreaElement, index: number, type: string) => {
  const selectionEnd = textarea.selectionEnd
  const text = textarea.value.substring(0, selectionEnd)
  const lines = text.split('\n')
  const lineCount = lines.length
  const lastLine = lines[lineCount - 1]
  selectionTop.value = Math.max(50, (index + 1) * 50 + 12)
  selectionLeft.value = Math.max(50, type ? '520px' : lastLine.length * 8)
}
// 处理文本选择事件
const handleTextSelect = (event, sceneId, index, type, key) => {
  if (event) {
    const selectionStart = event.target.selectionStart
    const selectionEnd = event.target.selectionEnd
    selectedTextInfo.value = {
      start: selectionStart,
      end: selectionEnd,
      textareaName: `inputRef-${sceneId}-${index}`,
      selectedIndex: `${index}`,
      key: key
    }
    if (selectionStart !== selectionEnd) {
      showSelectionButtons.value = true
      calculateButtonPosition(event.target, index, type)
    } else {
      showSelectionButtons.value = false
    }
  }
}
// 隐藏按钮
const hideButtons = () => {
  // Use setTimeout to allow click events on buttons to register before hiding them
  setTimeout(() => {
    showSelectionButtons.value = false
    activeTextarea.value = ''
  }, 200)
}
// 表单数据
let ideaForm = reactive({
  type: '',
  handleType: 1,
  prompt: '',
  background: '',
  characters: '',
  keywords: ''
})
const generatedContent = ref('')
const historyId = ref('')
// 传递给AIChat组件的上下文
const chatContext = computed(() => ({
  historyId: historyId.value,
  scriptId: route.query.id,
  type: ideaForm.type,
  handleType: ideaForm.handleType,
  prompt: ideaForm.prompt,
  background: ideaForm.background,
  characters: ideaForm.characters,
  keywords: ideaForm.keywords,
  generatedContent: generatedContent.value
}))
// 智能操作方法 - 修改为接收textarea名称参数
const handleSmartModify = () => {
  ideaForm.handleType = 1
  sendSelectedTextToAI()
}

const handleSmartExpand = () => {
  ideaForm.handleType = 2
  sendSelectedTextToAI()
}

const handleSmartShorten = () => {
  ideaForm.handleType = 3
  sendSelectedTextToAI()
}
// 发送选中文本到AIChat组件
const sendSelectedTextToAI = () => {
  const { start, end, textareaName } = selectedTextInfo.value
  const textareaElement = inputRefs.value[textareaName]
  if (textareaElement) {
    const selectionStart = start
    const selectionEnd = end
    const selectedText = textareaElement.textarea.value?.substring(selectionStart, selectionEnd)
    ideaForm.prompt = selectedText
    emit('expand', chatContext.value)
  }
}
const inputRefs = ref({})

// Method to set refs dynamically in template
const setInputRef = key => el => {
  if (el) {
    inputRefs.value[key] = el
  }
}
// 实现找到当时标记的文本位置并替换的方法
const replaceMarkedText = (newText: string) => {
  const { start, end, textareaName } = selectedTextInfo.value
  const inputElement = inputRefs.value[textareaName]
  if (inputElement && selectedTextInfo.value) {
    const currentValue = inputElement.textarea.value
    const newValue = currentValue.substring(0, start) + newText + currentValue.substring(end)
    inputElement.textarea.value = newValue

    showSelectionButtons.value = false
    // 更新相应的props.sceneData
    // 找到props.sceneData中相应的key等于selectedTextInfo.value.key的项
    const sceneData = props.sceneData.find(item => item.key === selectedTextInfo.value.key)
    sceneData.value = newValue
    localSceneData.value = JSON.parse(JSON.stringify(props.sceneData))
    selectedTextInfo.value = {
      start: 0,
      end: 0,
      textareaName: '',
      selectedIndex: 0
    }
    updateScene()
  }
}

const filterParams = ref({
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
  ]
})
const props = defineProps({
  sceneData: {
    type: Object,
    default: () => []
  },
  shotItem: {
    type: Array,
    default: () => []
  },
  sceneId: {
    type: String,
    default: 0
  },
  sceneTitleLabel: {
    type: String,
    default: ''
  },
  // 是否显示设置分镜数input框
  hideShotInput: {
    type: Boolean,
    default: false
  },
  // 是否显示智能扩写按钮
  showExpandButton: {
    type: Boolean,
    default: true
  },
  sceneIndex: {
    type: String,
    default: ''
  },
  // 替换的文本
  placeContent: {
    type: String,
    default: ''
  }
})
watch(
  () => props?.placeContent,
  newValue => {
    if (newValue) {
      // 找到当时标记的文本位置，替换
      replaceMarkedText(newValue)
    }
  }
)
// 增加中间变量，保存之前的分镜数据。如果正在编辑，则不更新分镜内容；
const localSceneData = ref([])
const shotNum = ref('')
const showHandleBtn = ref(false)
const inputs = computed(() => {
  if (!isEdit.value) {
    localSceneData.value = JSON.parse(JSON.stringify(props.sceneData))
    return props.sceneData.filter(item => item.key !== 'shotCount' && item.key !== 'id')
  } else {
    return localSceneData.value.filter(item => item.key !== 'shotCount' && item.key !== 'id')
  }
})
const isEdit = ref(false)
const scenePanelRef = ref(null)
const emit = defineEmits(['edit', 'delete', 'copy', 'save', 'add', 'update-scene', 'expand'])

// Debounce timer
let debounceTimer = null
const debounceDelay = 1000 // 1 second delay

const addItem = () => {
  emit('add', props.sceneIndex)
}

const editItem = item => {
  emit('edit', true, item)
  isEdit.value = true
}

watch(
  () => isEdit.value,
  newVal => {
    if (newVal) localSceneData.value = JSON.parse(JSON.stringify(localSceneData.value))
    else {
      localSceneData.value = JSON.parse(JSON.stringify(props.sceneData))
    }
  }
)
watch(
  () => props.shotItem,
  newValue => {
    if (newValue) {
      curStyleId.value = props.shotItem?.imageSelected?.style?.styleId
    }
  }
)
const deleteItem = item => {
  emit('delete', item, props.sceneIndex)
}

const copyItem = item => {
  emit('copy', item, props.sceneIndex, props.sceneData[props.sceneData.length - 2].value)
}

const updateScene = () => {
  emit('save', localSceneData.value, props.sceneIndex)
}

// 处理输入事件，添加防抖
const onInput = index => {
  // 清除现有的定时器
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }

  // 设置新的定时器
  debounceTimer = setTimeout(() => {
    updateScene()
    // 重置定时器引用
    debounceTimer = null
  }, debounceDelay)
}
const pollingTimer = ref(null)
const isPolling = ref(false)
// 开始轮询
const startPolling = shotId => {
  // 如果已经在轮询，先清除
  if (isPolling.value) {
    stopPolling()
  }

  isPolling.value = true
  console.log(`开始轮询分镜 ${shotId} 的首帧图片...`)

  const poll = async () => {
    try {
      const { info } = await getSingleShotImages({ id: shotId })
      // 更新分镜数据
      if (info && info.length) {
        // 检查是否还有状态为1(生成中)的图片
        const hasPendingImages = info.some(image => image.status === 1)

        // 更新父组件的分镜数据
        emit('update-scene', info, shotId)
        if (!hasPendingImages) {
          // 所有图片生成完成，停止轮询
          stopPolling()
          // 如果只生成一张首帧图，则更新父组件的imageSelected.url
          if (!props.shotItem.imageSelected.url) {
            if (info.length) props.shotItem.imageSelected.url = info[0].url
          }
          console.log(`分镜 ${shotId} 的首帧图片生成完成`)
        } else {
          // 继续轮询
          pollingTimer.value = setTimeout(poll, 3000) // 每3秒轮询一次
        }
      }
    } catch (error) {
      console.error('轮询获取分镜图片失败:', error)
      // 出错时继续轮询
      pollingTimer.value = setTimeout(poll, 3000)
    }
  }

  // 立即执行第一次轮询
  pollingTimer.value = setTimeout(poll, 0)
}

// 停止轮询
const stopPolling = () => {
  isPolling.value = false
  if (pollingTimer.value) {
    clearTimeout(pollingTimer.value)
    pollingTimer.value = null
  }
}

const route = useRoute()
// 如果是动漫，比例只有16：9和9：16
if (route.path.includes('aianime')) {
  filterParams.value.sizeOptions = [
    {
      label: '16:9',
      value: '16:9'
    },
    {
      label: '9:16',
      value: '9:16'
    }
  ]
}
const generateImage = async () => {
  const { aspectRatio, count } = filterParams.value
  // 请求生成首帧接口
  const params = {
    filmId: route.query.id,
    shotId: props.shotItem.id,
    styleId: curStyleId.value,
    aspectRatio,
    count
  }
  const { info } = await generateSingleShotImages(params)
  // 根据shotId查询生成进度
  startPolling(props.shotItem.id)
}
const modalVisible = ref(false)
const currentMediaUrl = ref('')
const mediaType = ref('')
const openMediaModal = (url, type) => {
  currentMediaUrl.value = url
  mediaType.value = type
  modalVisible.value = true
}
const closeMediaModal = () => {
  modalVisible.value = false
}
const handleEnlarge = url => {
  openMediaModal(url, 'image')
}
const handleDownload = url => {
  const link = document.createElement('a')
  link.href = url
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
const setMainImage = async imageItem => {
  let params = {
    id: props.shotItem.id,
    imageId: imageItem.id
  }
  await updateShot(params)
  props.shotItem.imageSelected.url = imageItem.url
  curStyleId.value = imageItem?.style?.styleId
  selectedStyleName.value = imageItem?.style?.styleName
}
const onMouseLeave = () => {
  if (!isEdit.value) showHandleBtn.value = false
}

const handlePanelClick = () => {
  isEdit.value = true
  emit('edit', isEdit.value)
}

// 点击外部区域时关闭编辑模式
const handleClickOutside = event => {
  // 如果点击的是ai对话，则不关闭编辑状态
  const target = event.target
  if (
    target.closest('.ai-chat-container') // AI对话容器
  ) {
    // 如果点击的是AI相关元素，不执行关闭操作
    return
  }
  if (target.closest('.scene-panel')) {
    return
  }
  if (scenePanelRef.value && !scenePanelRef.value.contains(event.target)) {
    isEdit.value = false
    emit('edit', isEdit.value)
  }
}

// 组件挂载时添加事件监听器
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

// 组件卸载时清理定时器和事件监听器
onUnmounted(() => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  // 清理轮询定时器
  stopPolling()
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped lang="scss">
/* 淡入淡出动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.add-btn-container {
  position: absolute;
  top: -16px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  width: 100%;
  height: 14px;
  cursor: pointer;
}
.add-btn {
  width: 38px;
  height: 14px;
  line-height: 14px;
  border-radius: 4px;
  text-align: center;
  background: var(--color-button-background-transparent);
  margin: auto;
  > span {
    background: var(--color-button-background-linear-green);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: var(--color-text-transparent);
    color: var(--color-text-transparent);
    font-size: 12px;
    font-weight: bold;
  }
}
@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
.scene-panel {
  .movie-role-container {
    padding: 0;
  }
  position: relative;
  padding-left: 20px;
  margin-top: 20px;
  background: rgb(24, 28, 36);
  border: 1px solid var(--color-text-title);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  &:hover,
  &.is-selected {
    background: rgba(24, 28, 36, 0.5);
  }
  .shot-box {
  }
  .scene-box {
    height: 280px;
    overflow-y: auto;
  }
  .shot-content-box {
    display: flex;
    justify-content: space-between;
    gap: 40px;
  }
  .shot-image-container {
    .shot-image {
      width: 380px;
      height: 214px;
      background: #232833;
      position: relative;
      border-radius: 20px;
      .shot-image-main {
        height: 100%;
        object-fit: cover;
        // border-radius: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: auto;
        color: var(--color-text-primary);
      }
      .shot-image-box {
        position: absolute;
        top: 0;
        left: 390px;
        .title {
          font-size: 16px;
          font-weight: bold;
          margin-bottom: 5px;
        }
        .images {
          display: flex;
          gap: 4px;
          width: 340px;
          max-height: 188px;
          overflow: auto;
          flex-wrap: wrap;
          &::-webkit-scrollbar {
            width: 4px;
          }
          &::-webkit-scrollbar-track {
            background: rgba(255, 255, 255, 0.2);
          }
          &::-webkit-scrollbar-thumb {
            background: rgba(255, 255, 255, 0.1);
            border: none;
          }
          .shot-image-wrapper {
            position: relative;
            width: 160px;
            height: 90px;
            border-radius: 4px;
            cursor: pointer;
            background: #2d333b;
            text-align: center;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            &:hover {
              opacity: 0.8;
            }
            &:nth-child(even) {
              margin-right: 10px;
            }
            .shot-icon {
              width: 22px;
              height: 22px;
            }
            :deep(.el-upload) {
              width: 100%;
              height: 100%;
            }
          }
          .loading-container {
            width: 160px;
            height: 90px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background-color: #2d333b;
            border-radius: 4px;

            .loading-spinner {
              width: 20px;
              height: 20px;
              border: 2px solid #4a4a4a;
              border-top: 2px solid #00bfff;
              border-radius: 50%;
              animation: spin 1s linear infinite;
              margin-bottom: 5px;
            }

            .loading-text {
              font-size: 12px;
              color: #fff;
            }
          }
          .img-box {
            width: 100%;
            height: 100%;
            position: relative;
            display: flex;
            align-items: center;
            flex-direction: column;
            justify-content: center;
            .img-operate {
              display: flex;
              align-items: center;
              gap: 6px;
              position: absolute;
              bottom: 6px;
              right: 6px;
              .download-btn,
              .enlarge-btn {
                width: 14px;
                height: 14px;
                opacity: 0;
                z-index: 2;
              }
              .enlarge-btn {
                height: 16px;
                width: 16px;
              }
            }
            &:hover {
              .download-btn,
              .enlarge-btn {
                opacity: 1;
                color: rgba(255, 255, 255, 0.9);
              }
            }
          }
        }
        .shot-image-item {
          height: 90px;
          // width: 160px;
          object-fit: cover;
          border-radius: 4px;
          &:hover {
            opacity: 0.8;
          }
        }
      }
    }
    .filter-box {
      display: flex;
      margin-top: 10px;
      align-items: center;
      gap: 10px;
      .style-btn {
        width: 120px;
        padding: 0 12px;
        border-radius: 4px;
        height: 48px;
        line-height: 48px;
        text-align: center;
        background: var(--color-button-background-transparent);
        cursor: pointer;
      }
      .shot-btn {
        min-height: 40px;
        min-width: 80px;
        border-radius: 5px;
        background: var(--color-button-background-linear-green1);
      }
    }
  }
  .shot-text-container {
    width: 800px;
    height: 270px;
    overflow-y: auto;
  }
  .custom-card {
    flex: 1;
    overflow: hidden;
    height: 356px;
    padding: 10px;
    box-sizing: border-box;
    color: var(--color-text-title);
    border-radius: 4px;
    cursor: pointer;

    .input-row {
      margin-bottom: 6px;
      &.dashed-border {
        margin-bottom: 15px;
        padding-bottom: 12px;
        border-bottom: 1px dashed var(--color-text-title);
      }
      .input-label {
        width: 100px;
        margin-right: 10px;
        font-size: 18px;
        color: var(--color-text-title);
      }
      :deep(.el-textarea__inner) {
        box-shadow: none;
        background: var(--color-button-background-transparent);
        border-radius: 5px;
        font-size: 16px;
        resize: none;
        &:focus {
          box-shadow: none;
        }
      }
      .card-input {
        font-size: 16px;
        color: var(--color-text-primary);
        flex: 1;
        .placeholder {
          color: rgba(255, 255, 255, 0.5);
        }
      }
      .handle-container {
        height: 28px;
        margin-left: 40px;
        gap: 10px;
        color: var(--color-text-primary);
        .shot-input {
          gap: 10px;
        }
        .icon {
          cursor: pointer;
          display: inline-block;
          width: 30px;
          height: 30px;
          background-size: 30px 30px;
          background-repeat: no-repeat;
          &.edit-icon {
            background-image: url('../../assets/images/idea/edit.png');
          }
          &.copy-icon {
            background-image: url('../../assets/images/idea/copy.png');
          }
          &.delete-icon {
            background-image: url('../../assets/images/idea/delete.png');
          }
          &:hover {
            opacity: 0.8;
            color: var(--color-text-title);
          }
        }
      }
    }
    .shot-setting {
      gap: 10px;
      .input-label {
        width: auto;
      }
    }
    .smart-buttons {
      position: absolute;
      display: flex;
      align-items: center;
      justify-content: space-around;
      z-index: 10;
      background: #000000;
      width: 500px;
      height: 60px;
      padding: 4px 20px;
      border-radius: 6px;
      .el-button {
        border: none;
        background: none;
        color: var(--color-text-title);
        font-size: 18px;
        &:hover {
          background: linear-gradient(90deg, #b465da 0%, #cf6cc9 33%, #ee609c 66%, #ee609c 100%);
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: var(--color-button-background-transparent);
        }
      }
    }
  }
  .btn {
    &.generate-button {
      margin-left: 20px;
    }
    .icon-intelligent {
      width: 16px;
      height: 13px;
      background-image: url('../../assets/images/idea/intelligent.svg');
      background-size: 16px 13px;
      margin-right: 5px;
    }
  }
}
</style>
