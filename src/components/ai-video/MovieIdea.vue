<template>
  <div class="main-content">
    <div class="tab-bar">
      <el-button :type="activeTab === 'video' ? 'primary' : 'default'" @click="activeTab = 'video'" class="tab-btn">视频生成</el-button>
      <el-button :type="activeTab === 'digital' ? 'primary' : 'default'" @click="activeTab = 'digital'" class="tab-btn">数字人生成</el-button>
      <el-button :type="activeTab === 'image' ? 'primary' : 'default'" @click="activeTab = 'image'" class="tab-btn">图片生成</el-button>
    </div>
    <!-- 视频生成Tab -->
    <div class="main-input-box" v-if="activeTab === 'video'">
      <!-- 新增外层渐变边框容器：解决border-image不支持圆角问题 -->
      <div class="input-border-wrapper">
        <div class="input-area">
          <div class="input-box">
            <div class="input-upload">
              <!-- 修改：上传镜头功能 -->
              <div class="upload-area" @click="uploadShot" v-if="!uploadedShot && !selectedRefImg">
                <span class="plus">+</span>
                <span class="upload-text">上传镜头</span>
              </div>
              <!-- 显示已上传的镜头图片 -->
              <div v-else-if="uploadedShot" class="uploaded-image-preview">
                <img :src="uploadedShot.url" alt="上传的镜头" class="preview-image" />
                <SvgIcon 
                  name="aivideo-delete" 
                  size="16"
                  @click.stop="removeShot" 
                  class="remove-image-icon"
                />
              </div>
              <!-- 显示参考图片 -->
              <div v-else-if="selectedRefImg" class="uploaded-image-preview">
                <img :src="selectedRefImg" alt="参考图片" class="preview-image" />
                <SvgIcon 
                  name="aivideo-delete" 
                  size="16" 
                  @click.stop="clearReferenceImage" 
                  class="remove-image-icon"
                />
              </div>
              <textarea
                v-model="dramaObj.prompt"
                placeholder="请您输入您想要生成的视频内容"
                :maxlength="maxChars"
                @input="handleInput"
                class="idea-input"
              ></textarea>
            </div>
            <div class="input-footer">
              <div class="tags">
                <div class="ratio-popover-box">
                  <el-popover
                    ref="ratioPopoverRef"
                    popper-class="popper-ratio-popover"
                    placement="top-start"
                    :width="400"
                    :teleported="false"
                    trigger="click"
                  >
                    <template #reference>
                      <el-button size="" type="primary" class="tag">
                        {{ selectedRatio }}<!--&nbsp;&nbsp;{{ selectedResolution.toUpperCase() }}-->
                      </el-button>
                    </template>
                    <div class="ratio-popover">
                      <div class="ratio-block">
                        <span class="resolution-title">选择比例</span>
                        <div class="ratio-options">
                          <el-button
                            v-for="ratio in ratios"
                            :key="ratio.value"
                            :type="selectedRatio === ratio.value ? 'primary' : 'default'"
                            @click="selectedRatio = ratio.value; ratioPopoverRef?.hide()"
                            class="ratio-btn">
                            <div class="ratio-icon-block">
                              <!-- 修复：正确绑定 SvgIcon 的 name 属性 -->
                              <span class="ratio-icon">
                                <SvgIcon :name="`aivideo-${ratio.icon}`" size="20" />
                              </span>
                              <span class="ratio-label">{{ ratio.label }}</span>
                            </div>
                          </el-button>
                        </div>
                      </div>
                      <!--<div class="resolution-block">
                        <span class="resolution-title">选择分辨率</span>
                        <div class="resolution-options">
                          <el-button
                            v-for="res in resolutions"
                            :key="res.value"
                            :type="selectedResolution === res.value ? 'default' : 'primary'"
                            @click="selectedResolution = res.value; ratioPopoverRef?.hide()"
                            class="resolution-btn"
                          >
                            {{ res.label }}
                          </el-button>
                        </div>
                      </div>
                      -->
                    </div>
                  </el-popover>
                </div>

                <div class="duration-popover-box">
                  <el-popover
                    ref="durationPopoverRef"
                    popper-class="popper-duration-popover"
                    placement="top-start"
                    :teleported="false"
                    trigger="click"
                  >
                    <template #reference>
                      <el-button size="" class="tag duration-tag">{{ selectedDuration }}s</el-button>
                    </template>
                    <div class="duration-popover">
                      <span class="duration-title">选择视频时长</span>
                      <div class="duration-options">
                        <el-button
                          v-for="duration in durations"
                          :key="duration"
                          :type="selectedDuration === duration ? 'default' : 'primary'"
                          @click="selectedDuration = duration; durationPopoverRef?.hide()"
                          class="duration-btn duration-btn-lang"
                        >
                          {{ duration }}s
                        </el-button>
                      </div>
                    </div>
                  </el-popover>
                </div>
                <div class="count-popover-box">
                  <el-popover
                    ref="countPopoverRef"
                    popper-class="popper-count-popover"
                    placement="top-start"
                    :teleported="false"
                    trigger="click"
                  >
                    <template #reference>
                      <el-button size="" class="tag count-tag">{{ selectedCount }}个</el-button>
                    </template>
                    <div class="count-popover">
                      <div class="count-options">
                        <el-button
                          v-for="count in counts"
                          :key="count"
                          :type="selectedCount === count ? 'default' : 'primary'"
                          @click="selectedCount = count; countPopoverRef?.hide()"
                          class="count-btn"
                        >
                          {{ count }}个
                        </el-button>
                      </div>
                    </div>
                  </el-popover>
                </div>
              </div>
              <div class="action-buttons">
                <!-- 显示星币数 -->
                <div class="star-coin-info coin-btn">
                  <!-- <span v-if="isFetchingStarCoin" class="coin-loading">获取中...</span> -->
                  <span class="coin-value">{{ totalStarCoin }}</span>
                  <span class="coin-btn">星币</span>
                </div>
                <a
                  class="ai-btn" 
                  data-text="AI对话"
                  @click="handleAiVideoButtonClick" 
                >AI对话</a>
                <!-- 修改开始创作按钮，添加加载状态 -->
                <el-button 
                  type="primary" 
                  @click="startCreation" 
                  class="btn create-btn"
                  :loading="isCreating"
                  :disabled="isCreating"
                >
                  {{ isCreating ? '提交中...' : '开始创作' }}
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 数字人生成Tab -->
    <div class="main-input-box input-box-digital" v-else-if="activeTab === 'digital'">
      <!-- 新增外层渐变边框容器 -->
      <div class="input-border-wrapper">
        <div class="input-area">
          <div class="input-box">
            <div class="input-upload input-upload-digital">
              <div class="digital-upload-row">
                <!-- 修改：添加角色上传功能 -->
                <div class="digital-upload-card" @click="addRole" v-if="!uploadedRole && !selectedRefImg">
                  <span class="plus">+</span>
                  <span class="upload-text">角色</span>
                </div>
                <!-- 显示已上传的角色图片 -->
                <div v-else-if="uploadedRole" class="uploaded-role-preview">
                  <img :src="uploadedRole.url" alt="上传的角色" class="preview-image" />
                  <SvgIcon 
                    name="aivideo-delete" 
                    size="16" 
                    @click.stop="removeRole" 
                    class="remove-role-icon"
                  />
                </div>
                <!-- 显示参考图片 -->
                <div v-else-if="selectedRefImg" class="uploaded-role-preview">
                  <img :src="selectedRefImg" alt="参考图片" class="preview-image" />
                  <SvgIcon 
                    name="aivideo-delete" 
                    size="16" 
                    @click.stop="clearReferenceImage" 
                    class="remove-role-icon"
                  />
                </div>
                
                <!-- 修改：添加音频上传功能 -->
                <div class="digital-upload-card" @click="addAudio" v-if="!uploadedAudio && !selectedAudio">
                  <span class="plus">+</span>
                  <span class="upload-text">添加音频</span>
                </div>
                <!-- 显示已上传的音频文件 -->
                <div v-else-if="uploadedAudio" class="uploaded-audio-preview">
                  <div class="audio-info">
                    <SvgIcon name="aivideo-audio" size="20" />
                    <span class="audio-name">{{ uploadedAudio.name }}</span>
                    <SvgIcon 
                      name="aivideo-delete" 
                      size="16" 
                      @click.stop="removeAudio" 
                      class="remove-audio-icon"
                    />
                  </div>
                </div>
                <!-- 显示参考音频 -->
                <div v-else-if="selectedAudio" class="uploaded-audio-preview">
                  <div class="audio-info">
                    <SvgIcon name="aivideo-audio" size="20" />
                    <span class="audio-name">参考音频</span>
                    <SvgIcon 
                      name="aivideo-delete" 
                      size="16" 
                      @click.stop="clearReferenceAudio" 
                      class="remove-audio-icon"
                    />
                  </div>
                </div>
              </div>
              <textarea
                placeholder="暂不支持添加输入文字"
                :maxlength="maxChars"
                @input="handleInput"
                class="idea-input idea-input-digital"
                readonly
              ></textarea>
            </div>
            <div class="input-footer">
              <div class="tags">
                <div class="duration-popover-box" v-if="false">
                  <el-popover
                    ref="digitalModePopoverRef"
                    popper-class="popper-duration-popover"
                    placement="top-start"
                    :teleported="false"
                    trigger="click"
                  >
                    <template #reference>
                      <el-button size="" class="tag duration-tag">
                        {{ selectedDigitalMode.label }}
                      </el-button>
                    </template>
                    <div class="duration-popover">
                      <span class="duration-title">选择模式</span>
                      <div class="duration-options">
                        <el-button
                          v-for="option in digitalMode.options"
                          :key="option.value"
                          :type="selectedDigitalMode.value === option.value ? 'default' : 'primary'"
                          @click="handleModeChange(option); digitalModePopoverRef?.hide()"
                          class="duration-btn"
                        >
                          {{ option.label }}
                        </el-button>
                      </div>
                    </div>
                  </el-popover>
                </div>
              </div>
              <div class="action-buttons">
                <!-- 显示星币数 -->
                <div class="star-coin-info coin-btn">
                  <!--<span v-if="isFetchingStarCoin" class="coin-loading">获取中...</span>-->
                  <span class="coin-value">{{ digitalTotalStarCoin }}</span>
                  <span class="coin-btn">星币</span>
                </div>
                <a
                  class="ai-btn" 
                  data-text="AI对话"
                  @click="handleAiVideoButtonClick" 
                >AI对话</a>
                <!-- 修改开始创作按钮，添加加载状态 -->
                <el-button 
                  type="primary" 
                  @click="startCreation" 
                  class="btn create-btn"
                  :loading="isCreating"
                  :disabled="isCreating"
                >
                  {{ isCreating ? '提交中...' : '开始创作' }}
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 图片生成Tab -->
    <div class="main-input-box input-box-image" v-else-if="activeTab === 'image'">
      <!-- 新增外层渐变边框容器 -->
      <div class="input-border-wrapper">
        <div class="input-area">
          <div class="input-box">
            <div class="input-upload">
              <!-- 修改：上传图片功能 -->
              <div class="upload-area" @click="uploadThumb" v-if="!uploadedImage && !selectedRefImg">
                <span class="plus">+</span>
                <span class="upload-text">上传图片</span>
              </div>
              <!-- 显示已上传的图片 -->
              <div v-else-if="uploadedImage" class="uploaded-image-preview">
                <img :src="uploadedImage.url" alt="上传的图片" class="preview-image" />
                <SvgIcon 
                  name="aivideo-delete" 
                  size="16" 
                  @click.stop="removeImage" 
                  class="remove-image-icon"
                />
              </div>
              <!-- 显示参考图片 -->
              <div v-else-if="selectedRefImg" class="uploaded-image-preview">
                <img :src="selectedRefImg" alt="参考图片" class="preview-image" />
                <SvgIcon 
                  name="aivideo-delete" 
                  size="16" 
                  @click.stop="clearReferenceImage" 
                  class="remove-image-icon"
                />
              </div>
              <textarea
                v-model="dramaObj.prompt"
                placeholder="请您输入您想要生成的图片内容"
                :maxlength="maxChars"
                @input="handleInput"
                class="idea-input"
              ></textarea>
            </div>
            <div class="input-footer">
              <div class="tags">
                <div class="ratio-popover-box">
                  <el-popover
                    ref="ratioPopoverRef"
                    popper-class="popper-ratio-popover"
                    placement="top-start"
                    :width="400"
                    :teleported="false"
                    trigger="click"
                  >
                    <template #reference>
                      <el-button size="" type="primary" class="tag">
                        {{ selectedRatio }}<!--&nbsp;&nbsp;{{ selectedResolution.toUpperCase() }}-->
                      </el-button>
                    </template>
                    <div class="ratio-popover">
                      <div class="ratio-block">
                        <span class="resolution-title">选择比例</span>
                        <div class="ratio-options">
                          <el-button
                            v-for="ratio in ratios"
                            :key="ratio.value"
                            :type="selectedRatio === ratio.value ? 'primary' : 'default'"
                            @click="selectedRatio = ratio.value; ratioPopoverRef?.hide()"
                            class="ratio-btn">
                            <div class="ratio-icon-block">
                              <!-- 修复：正确绑定 SvgIcon 的 name 属性 -->
                              <span class="ratio-icon">
                                <SvgIcon :name="`aivideo-${ratio.icon}`" size="20" />
                              </span>
                              <span class="ratio-label">{{ ratio.label }}</span>
                            </div>
                          </el-button>
                        </div>
                      </div>
                      <!--
                      <div class="resolution-block">
                        <span class="resolution-title">选择分辨率</span>
                        <div class="resolution-options">
                          <el-button
                            v-for="res in resolutions"
                            :key="res.value"
                            :type="selectedResolution === res.value ? 'default' : 'primary'"
                            @click="selectedResolution = res.value; ratioPopoverRef?.hide()"
                            class="resolution-btn"
                          >
                            {{ res.label }}
                          </el-button>
                        </div>
                      </div>
                      -->
                    </div>
                  </el-popover>
                </div>
                <div class="count-popover-box">
                  <el-popover
                    ref="countPopoverRef"
                    popper-class="popper-count-popover"
                    placement="top-start"
                    :teleported="false"
                    trigger="click"
                  >
                    <template #reference>
                      <el-button size="" class="tag count-tag">{{ selectedCount }}个</el-button>
                    </template>
                    <div class="count-popover">
                      <div class="count-options">
                        <el-button
                          v-for="count in counts"
                          :key="count"
                          :type="selectedCount === count ? 'default' : 'primary'"
                          @click="selectedCount = count; countPopoverRef?.hide()"
                          class="count-btn"
                        >
                          {{ count }}个
                        </el-button>
                      </div>
                    </div>
                  </el-popover>
                </div>
              </div>
              <div class="action-buttons">
                <!-- 显示星币数 -->
                <div class="star-coin-info coin-btn">
                  <!--<span v-if="isFetchingStarCoin" class="coin-loading">获取中...</span>-->
                  <span class="coin-value">{{ totalStarCoin }}</span>
                  <span class="coin-btn">星币</span>
                </div>
                <a
                  class="ai-btn"
                  data-text="AI对话"
                  @click="handleAiVideoButtonClick" 
                >AI对话</a>
                <!-- 修改开始创作按钮，添加加载状态 -->
                <el-button 
                  type="primary" 
                  @click="startCreation" 
                  class="btn create-btn"
                  :loading="isCreating"
                  :disabled="isCreating"
                >
                  {{ isCreating ? '提交中...' : '开始创作' }}
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import SvgIcon from '../SvgIcon.vue'
import { ElMessage, type PopoverInstance } from 'element-plus'
import { generateRole, getImageStarCoin, getVideoStarCoin10, getVideoStarCoin5, getDigitalStarCoin, getDigitalCoinDuration, getDigitalDurationByUrl } from '@/api/video'
import { usePlotStore } from '@/store/plot'
const plotStore = usePlotStore()

// 定义props
const props = defineProps({
  editData: {
    type: Object,
    default: null
  }
})

// 弹窗引用
const ratioPopoverRef = ref<PopoverInstance>()
const durationPopoverRef = ref<PopoverInstance>()
const countPopoverRef = ref<PopoverInstance>()
const digitalModePopoverRef = ref<PopoverInstance>()

// 星币数状态
const videoStarCoin10 = ref(0)
const videoStarCoin5 = ref(0)
const imageStarCoin = ref(0)
const digitalStarCoin = ref(0) //数字人单秒的星币数
const digitalTotalStarCoin = ref(0) //数字人星币数

//const isFetchingStarCoin = ref(false)

// 核心数据
const dramaObj = ref({
  imagine: 0,
  prompt: ''
})
const activeTab = ref('video')
const maxChars = 10000 // 最大字符数
const currentChars = computed(() => dramaObj.value.prompt.length)

// 新增：计算总星币消耗（根据不同的tab类型计算）
const totalStarCoin = computed(() => {
  // 根据不同tab计算星币消耗
  if (activeTab.value === 'video') {
    // 视频生成：5s和10s价格不同
    const baseCoin = selectedDuration.value === 5 
      ? (Number(videoStarCoin5.value) || 0) 
      : (Number(videoStarCoin10.value) || 0)
    return baseCoin * selectedCount.value
  } else if (activeTab.value === 'image') {
    // 图片生成使用图片专用星币数
    const baseCoin = Number(imageStarCoin.value) || 0
    return baseCoin * selectedCount.value
  }
  // 数字人生成使用专用计算方式，在digitalTotalStarCoin中处理
  return 0
})

// 定义事件
const emit = defineEmits(['ai-video-click', 'creation-started', 'edit-item'])

// 添加watch来监听editData的变化
watch(() => props.editData, (newData) => {
  console.log('监听到editData变化:', newData)
  if (newData) {
    populateEditData(newData)
  }
}, { immediate: true })

// 填充编辑数据到表单
const populateEditData = (data: any) => {
  // 设置标签页
  activeTab.value = getTypeTab(data.type)
  
  // 设置提示文本
  dramaObj.value.prompt = data.prompt || ''

  // 根据类型设置特定参数
  switch (data.type) {
    case 'video':
      // 设置视频参数
      selectedRatio.value = data.aspectRatio || '16:9'
      //selectedResolution.value = data.resolution || '720p'
      // 先将值转为字符串，再截取除最后一个字符外的部分
      selectedDuration.value = parseInt(data.duration?.slice(0, -1)) || 5
      selectedCount.value = data.content?.length || 1
      break
      
    case 'image':
      // 设置图片参数
      selectedCount.value = data.content?.length || 1
      break
      
    case 'digitalPerson':
      // 设置数字人参数
      // 处理模式设置
      if (data.mode) {
        const modeOption = digitalMode.value.options.find(option => option.value === data.mode)
        if (modeOption) {
          selectedDigitalMode.value = modeOption
        } else {
          selectedDigitalMode.value = { value: 'normal', label: '普通模式' }
        }
      } else {
        selectedDigitalMode.value = { value: 'normal', label: '普通模式' }
      }
      break
  }
  
    // 如果有参考图片URL，则设置显示
  // 处理参考图片URL
  if (data.refImg) {
    selectedRefImg.value = data.refImg
    // 只有在数字人标签页才设置角色图片
    if (activeTab.value === 'digital') {
      uploadedRole.value = {
        url: data.refImg,
        file: new File([], '图片.jpg') // 创建一个空文件作为占位符
      }
    }
  } else {
    // 清除角色图片
    if (uploadedRole.value) {
      URL.revokeObjectURL(uploadedRole.value.url)
      uploadedRole.value = null
    }
    selectedRefImg.value = ''
  }
  
  // 处理音频URL
  if (data.audio) {
    selectedAudio.value = data.audio
     // 数字人编辑时，直接计算星币
   if (activeTab.value === 'digital') {
    console.log('数字人编辑时，直接计算星币')
      calculateDigitalStarCoin(data.audio)
    }
  } else {
    // 清除音频
    uploadedAudio.value = null
    selectedAudio.value = ''
  }

  // 清除其他不需要的上传文件
  if (activeTab.value !== 'video') {
    if (uploadedShot.value) {
      URL.revokeObjectURL(uploadedShot.value.url)
      uploadedShot.value = null
    }
  }
  
  if (activeTab.value !== 'image') {
    if (uploadedImage.value) {
      URL.revokeObjectURL(uploadedImage.value.url)
      uploadedImage.value = null
    }
  }
}
// 添加数字人星币计算方法
const calculateDigitalStarCoin = async (audioUrl: string) => {
  if (!audioUrl) return
  
  try {
    // 构造请求参数
    const params: any = {
      url: audioUrl
    }
    console.log('参考音频时长333:', params)
    const durationResult = await getDigitalDurationByUrl(params)
    console.log('参考音频时长333:', durationResult)
    if (durationResult.code == 0) {
      digitalTotalStarCoin.value = Math.ceil(digitalStarCoin.value * durationResult.info)
    }
  } catch (error) {
    console.error('获取参考音频时长失败:', error)
  }
}
// 方法
const handleModeChange = (option: { value: string; label: string }) => {
  selectedDigitalMode.value = option
  //ElMessage.info(`已切换到${option.label}`)
}

// 根据类型获取标签页
const getTypeTab = (type: string) => {
  switch (type) {
    case 'video':
      return 'video'
    case 'image':
      return 'image'
    case 'digitalPerson':
      return 'digital'
    default:
      return 'video'
  }
}

// 上传文件相关状态
const uploadedImage = ref<{url: string, file: File} | null>(null)
const uploadedAudio = ref<{name: string, file: File} | null>(null)
const uploadedShot = ref<{url: string, file: File} | null>(null) // 上传镜头图片
const uploadedRole = ref<{url: string, file: File} | null>(null) // 上传角色图片

// 视频生成配置
const ratios = [
  { value: '1:1', label: '1:1', icon: '1-1' },
  { value: '16:9', label: '16:9', icon: '16-9' },
  { value: '9:16', label: '9:16', icon: '9-16' },
  { value: '3:4', label: '3:4', icon: '3-4' },
  { value: '4:3', label: '4:3', icon: '4-3' }
]
const resolutions = [
  { value: '720p', label: '720P' },
  { value: '1080p', label: '1080P' }
]
const counts = [4, 3, 2, 1]
const durations = [5, 10]
const selectedCount = ref(1)
const selectedDuration = ref(5)
const selectedRatio = ref('16:9')
//const selectedResolution = ref('720p')
const selectedRefImg = ref('')
const selectedAudio = ref('')

// 数字人配置
const selectedDigitalMode = ref({ value: 'normal', label: '普通模式' })
const digitalMode = ref({
  options: [
    { value: 'normal', label: '普通模式' },
    { value: 'master', label: '大师模式' }
  ]
})

// AI写歌词按钮点击事件处理
const handleAiVideoButtonClick = () => {
  emit('ai-video-click')
}

// 获取星币数
const fetchStarCoin = async () => {
  try {
    // 获取视频5s价格
    const video5Result = await getVideoStarCoin5()
    if (video5Result.code == 0) {
      videoStarCoin5.value = video5Result.info || 0
    }
    
    // 获取视频10s价格
    const video10Result = await getVideoStarCoin10()
    if (video10Result.code == 0) {
      videoStarCoin10.value = video10Result.info || 0
    }
    
    // 获取图片价格
    const imageResult = await getImageStarCoin()
    if (imageResult.code == 0) {
      imageStarCoin.value = imageResult.info || 0
    }
    
    // 获取数字人单秒价格
    const digitalResult = await getDigitalStarCoin()
    if (digitalResult.code == 0) {
      digitalStarCoin.value = digitalResult.info || 0
    }
  } catch (error) {
    console.error('获取星币数失败:', error)
  }
}

// 监听音频上传变化，计算数字人总星币
watch([uploadedAudio, selectedAudio], async ([newAudio, newAudioUrl]) => {
  console.log('音频文件变化:', { newAudio, newAudioUrl })
  

  // 优先处理上传的音频文件
  if (newAudio && newAudio.file) {
    try {
      // 构造请求参数
      const params: any = {
        file: newAudio.file
      }
      // 获取音频时长
      const durationResult = await getDigitalCoinDuration(params)
      console.log('上传音频时长:', durationResult.info)
      if (durationResult.code == 0) {
        // 计算总星币 = 单秒星币 × 音频时长
        digitalTotalStarCoin.value = Math.ceil(digitalStarCoin.value * durationResult.info)
      }
    } catch (error) {
      console.error('获取上传音频时长失败:', error)
    }
  } 
  // 如果没有上传音频但有音频URL（编辑情况）
  else if (newAudioUrl) {
    try {
       // 构造请求参数
      const params: any = {
        url: newAudioUrl
      }
      console.log('参考音频时长:', newAudioUrl)
      // 获取音频时长
      const durationResult = await getDigitalDurationByUrl(params)
      console.log('参考音频时长:', durationResult)
      if (durationResult.code == 0) {
        // 计算总星币 = 单秒星币 × 音频时长
        digitalTotalStarCoin.value = Math.ceil(digitalStarCoin.value * durationResult.info)
      }
    } catch (error) {
      console.error('获取参考音频时长失败:', error)
    }
  } 
  // 如果既没有上传音频也没有参考音频URL
  else {
    digitalTotalStarCoin.value = 0
  }
})

// 路由与Store
const router = useRouter()
const plot = ref({
  selectedType: '',
  options: []
})
const category = ref({
  selectedType: '',
  options: []
})

// 方法
// 修改：添加角色上传功能
const addRole = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (file) {
      // 验证文件大小（例如限制为5MB）
      if (file.size > 5 * 1024 * 1024) {
        ElMessage.error('图片文件大小不能超过5MB')
        return
      }
      
      const url = URL.createObjectURL(file)
      uploadedRole.value = {
        url: url,
        file: file
      }
      // 清除参考图片URL，因为我们现在有了新的上传文件
      selectedRefImg.value = ''
      //ElMessage.success('角色图片上传成功')
    }
  }
  input.click()
}

// 修改：删除角色图片
const removeRole = () => {
  if (uploadedRole.value) {
    URL.revokeObjectURL(uploadedRole.value.url)
    uploadedRole.value = null
    //ElMessage.info('角色图片已删除')
  }
    // 同时清除参考图片URL
  selectedRefImg.value = ''
}

// 修改：添加音频上传功能
const addAudio = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'audio/mp3,audio/wav,audio/mpeg'
  input.onchange = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (file) {
      // 验证文件大小（例如限制为10MB）
      if (file.size > 10 * 1024 * 1024) {
        ElMessage.error('音频文件大小不能超过10MB')
        return
      }
      
      uploadedAudio.value = {
        name: file.name,
        file: file
      }
      // 清除参考音频URL，因为我们现在有了新的上传文件
      selectedAudio.value = ''
      ElMessage.success('音频上传成功')
    }
  }
  input.click()
}

// 修改：删除音频
const removeAudio = () => {
  if (uploadedAudio.value) {
    uploadedAudio.value = null
  }
  // 同时清除参考音频URL
  selectedAudio.value = ''
}

// 修改：上传镜头功能
const uploadShot = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (file) {
      // 验证文件大小（例如限制为5MB）
      if (file.size > 5 * 1024 * 1024) {
        ElMessage.error('图片文件大小不能超过5MB')
        return
      }
      
      const url = URL.createObjectURL(file)
      uploadedShot.value = {
        url: url,
        file: file
      }
      ElMessage.success('镜头图片上传成功')
    }
  }
  input.click()
}

// 修改：删除镜头图片
const removeShot = () => {
  if (uploadedShot.value) {
    URL.revokeObjectURL(uploadedShot.value.url)
    uploadedShot.value = null
    //ElMessage.info('镜头图片已删除')
  }
}

// 修改：上传图片功能
const uploadThumb = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (file) {
      // 验证文件大小（例如限制为5MB）
      if (file.size > 5 * 1024 * 1024) {
        ElMessage.error('图片文件大小不能超过5MB')
        return
      }
      
      const url = URL.createObjectURL(file)
      uploadedImage.value = {
        url: url,
        file: file
      }
      ElMessage.success('图片上传成功')
    }
  }
  input.click()
}

// 修改：删除图片
const removeImage = () => {
  if (uploadedImage.value) {
    URL.revokeObjectURL(uploadedImage.value.url)
    uploadedImage.value = null
    //ElMessage.info('图片已删除')
  }
}

const handleInput = () => {} // 输入处理（可扩展验证逻辑）

// 添加执行状态ref
const isCreating = ref(false)

// 修改 startCreation 函数以支持友好的交互提示
const startCreation = async () => {
  if (!dramaObj.value.prompt.trim() && activeTab.value !== 'digital') {
    ElMessage.warning('请输入创意内容')
    return
  }
  
  // 设置执行状态为true，显示正在执行提示
  isCreating.value = true
  
  try {
    // 构造请求参数
    const params: any = {
      prompt: dramaObj.value.prompt,
      count: selectedCount.value
    }
    
    // 根据不同tab设置taskType和其他参数
    if (activeTab.value === 'video') {
      params.taskType = 'AIVIDEO'
      params.aspectRatio = selectedRatio.value
      params.videoDuration = selectedDuration.value === 5 ? 'DURATION_5S' : 'DURATION_10S'
      
      // 如果有上传的镜头图片
      if (uploadedShot.value) {
        params.imageFile = uploadedShot.value.file
      } else if (selectedRefImg.value) { 
        params.refImg = selectedRefImg.value
      }
    } else if (activeTab.value === 'digital') {
      params.taskType = 'DIGITAL_PERSON'
      // 检查是否有上传的角色图片或参考图片
      if (!uploadedRole.value && !selectedRefImg.value) {
        ElMessage.error('缺少角色图片')
        return
      }
      // 检查是否有上传的音频或参考音频
      if (!uploadedAudio.value && !selectedAudio.value) {
        ElMessage.error('缺少音频')
        return
      }
      
      // 如果有参考图片URL
      if (selectedRefImg.value) {
        params.refImg = selectedRefImg.value
      } else if (uploadedRole.value) {
      // 如果有上传的角色图片
        params.imageFile = uploadedRole.value.file
      } 
      
      // 如果有参考音频URL
      if (selectedAudio.value) {
        params.audioUrl = selectedAudio.value
      } else if (uploadedAudio.value) {
        // 如果有上传的音频
        params.audioFile = uploadedAudio.value.file
      }
      params.count = 1
      params.prompt = ""
    } else if (activeTab.value === 'image') {
      params.taskType = 'AIIMAGE'
      params.aspectRatio = selectedRatio.value // 图片生成默认1:1
      
      // 如果有上传的图片
      if (uploadedImage.value) {
        params.imageFile = uploadedImage.value.file
      }
      // 如果有参考图片URL
      else if (selectedRefImg.value) {
        params.refImg = selectedRefImg.value
      }
    }
    
    // 显示正在执行的提示
    ElMessage.info('正在提交任务，请稍候...')
    
    // 调用生成接口
    const { info, msg, code } = await generateRole(params)
    if (code == 0) {
      // 将sourceId传递给父组件用于轮询
      emit('creation-started', info.sourceId)

      //清空所有输入框内容
      clearAllInputs()

      ElMessage.success('任务已提交，正在生成中...')
    } else {
      ElMessage.error(msg || '生成失败')
    }
  } catch (error) {
    console.error('生成失败:', error)
    //ElMessage.error('生成失败')
  } finally {
    // 无论成功或失败，都将执行状态设为false
    isCreating.value = false
  }
}

// 清空所有输入框内容，包括所有图片和输入文字
const clearAllInputs = () => {
  // 清空输入文字
  dramaObj.value.prompt = ''
  
  // 清空所有上传的图片和文件
  if (uploadedImage.value) {
    URL.revokeObjectURL(uploadedImage.value.url)
    uploadedImage.value = null
  }
  
  if (uploadedAudio.value) {
    uploadedAudio.value = null
  }
  
  if (uploadedShot.value) {
    URL.revokeObjectURL(uploadedShot.value.url)
    uploadedShot.value = null
  }
  
  if (uploadedRole.value) {
    URL.revokeObjectURL(uploadedRole.value.url)
    uploadedRole.value = null
  }
}

// 添加清除参考图片的函数
const clearReferenceImage = () => {
  selectedRefImg.value = ''
  if (uploadedRole.value) {
    URL.revokeObjectURL(uploadedRole.value.url)
    uploadedRole.value = null
  }
  //ElMessage.info('参考图片已清除')
}

// 添加清除参考音频的函数
const clearReferenceAudio = () => {
  selectedAudio.value = ''
  if (uploadedAudio.value) {
    uploadedAudio.value = null
  }
  //ElMessage.info('参考音频已清除')
}

// 页面加载时获取星币数
onMounted(() => {
  fetchStarCoin()
})

// 组件销毁时清理URL对象
onUnmounted(() => {
  if (uploadedImage.value) {
    URL.revokeObjectURL(uploadedImage.value.url)
  }
  if (uploadedShot.value) {
    URL.revokeObjectURL(uploadedShot.value.url)
  }
  if (uploadedRole.value) {
    URL.revokeObjectURL(uploadedRole.value.url)
  }
})
</script>

<style scoped lang="scss">
/* 星币信息样式 */
.star-coin-info {
  display: flex;
  align-items: center;
  background: rgba(26, 238, 243, 0.2);
  border-radius: 4px;
  padding: 4px 8px;
  margin-right: 10px;
  font-size: 12px;
  color: rgba(26, 238, 243, 0.2);
}

.coin-loading {
  color: #999;
}

/* 已上传图片预览样式 */
.uploaded-image-preview, .uploaded-role-preview {
  position: relative;
  width: 70px;
  height: 80px;
  border-radius: 10px;
  overflow: hidden;
  margin: 0 0 10px 10px;
  border: 1px solid;
  box-sizing: border-box;
  border-image: linear-gradient(90deg, rgba(252, 0, 255, 1) 0%, rgba(10, 210, 223, 1) 100%) 1;
  
  .preview-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .remove-image-icon, .remove-role-icon {
    position: absolute;
    top: 4px;
    right: 4px;
    cursor: pointer;
    border-radius: 50%;
    padding: 2px;
    
    &:hover {
      background: rgba(0, 0, 0, 0.5);
    }
  }
}
.uploaded-role-preview {
  margin-left: 5px;
  width: 60px;
}
/* 已上传音频预览样式 */
.uploaded-audio-preview {
  position: relative;
  width: 60px;
  height: 80px;
  border-radius: 10px;
  overflow: hidden;
  margin: 0 0 10px 0;
  border: 1px solid;
  box-sizing: border-box;
  border-image: linear-gradient(90deg, rgba(252, 0, 255, 1) 0%, rgba(10, 210, 223, 1) 100%) 1;
  background: rgba(24, 28, 36, 1);
  
  .audio-info {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    padding: 8px;
    box-sizing: border-box;
    
    .audio-name {
      font-size: 10px;
      color: #fff;
      text-align: center;
      margin-top: 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      width: 100%;
    }
    
    .remove-audio-icon {
      position: absolute;
      top: 4px;
      right: 4px;
      cursor: pointer;
      border-radius: 50%;
      padding: 2px;
      
      &:hover {
        background: rgba(0, 0, 0, 0.5);
      }
    }
  }
}

/* 1. 新增：外层渐变边框容器（核心修复） */
.input-border-wrapper {
  /* 渐变背景作为边框 */
  background: linear-gradient(90deg, #fc00ff 0%, #0ad2df 100%);
  /* 内边-padding=边框宽度 */
  padding: 1px;
  /* 圆角与内部容器一致 */
  border-radius: 8px;
  /* 继承父容器宽度，确保布局一致 */
  box-sizing: border-box;
}

/* 2. 修复input-area：移除border-image，使用纯色边框+背景裁剪 */
.input-area {
  padding: 10px;
  /* 关键：内部容器用纯色边框，通过外层容器实现渐变 */
  border: none;
  background: rgba(24, 28, 36, 1); /* 与页面背景一致，避免透底 */
  border-radius: 8px; /* 与外层容器圆角一致 */
  box-sizing: border-box;
  /* 清除原有伪元素（原渐变实现方式） */
  &::before {
    display: none !important;
  }
}

/* 3. 保留原有样式，确保其他布局正常 */
:deep(.popper-duration-popover) {
  width: 190px !important;
  min-width: 190px !important;
  max-width: 190px !important;
  padding: 10px !important;
  .duration-title {
    line-height: 30px;
    display: block;
  }
}
.input-upload-digital .idea-input-digital{
  width: 80%;
}
:deep(.idea-input-digital) {

  color: #ffffff !important;
  opacity: 1 !important;
  &::-webkit-input-placeholder,
  &::-moz-placeholder,
  &:-ms-input-placeholder {
    color: #ffffff !important;
    opacity: 1 !important;
  }
}

.ratio-icon-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 8px 15px;
  box-sizing: border-box;
}

.ratio-icon {
  font-size: 24px;
  margin-bottom: 4px;
  color: #fff;
  line-height: 1;
}

.ratio-options {
  margin-bottom: 1px;
}

.ratio-label {
  font-size: 12px;
  color: #ccc;
  line-height: 1.2;
  white-space: nowrap;
}


/* 确保按钮有足够的高度 */
.ratio-btn {
  width: 40px !important;
  height: 50px !important;
  min-height: 50px !important;
  max-height: 50px !important;
  padding: 0 !important;
  margin: 5px !important;
  border-radius: 8px;
  background: rgba(35, 37, 51, 1);
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.input-area::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 1px;
  background: linear-gradient(90deg, #fc00ff 0%, #0ad2df 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;

  z-index: 1;
}

.main-input-box .input-area {
  border-radius: 8px 8px 8px 8px !important;

}

.main-input-box .input-area::before {
  border-radius: 8px 8px 8px 8px !important;
}

:deep(.input-area) {
  border: none !important;
  box-shadow: none !important;
}

/* 优化 ratio-popover 样式 */
:deep(.popper-ratio-popover) {
  width: 280px !important;
  min-width: 280px !important;
  max-width: 280px !important;
  padding: 10px !important;

  border-radius: 12px !important;
  border: 1px solid rgba(58, 63, 92, 0.5) !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2) !important;
  box-sizing: border-box !important;
}

:deep(.popper-ratio-popover .ratio-popover .resolution-btn) {
  border-radius: 8px;
  font-size: 12px;
  padding: 0 ;

}
.resolution-btn {
  height: 20px !important;
  min-height: 20px !important;
  max-height:20px !important;
  padding: 10px 15px !important;
  border-radius: 6px !important;
  margin: 0 4px;
}
.resolution-title{
  font-size: 10px;
  display: block;
  color: white;
  line-height: 30px;
}

.ratio-btn.el-button--primary
 {
   background: var(--color-button-background-transparent);
  border: none;
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 12px;
  color: rgba(0, 0, 0, 1);
  text-align: left;
  vertical-align: top;
}
/* 使用深度选择器确保覆盖 Element Plus 的默认样式 */
:deep(.popper-count-popover) {
  width: 60px !important;
  min-width: 80px !important;
  max-width: 80px !important;
  padding: 12px !important;
  box-sizing: border-box !important;
}

:deep(.popper-count-popover .count-popover) {
  width: 100% !important;
  padding: 0 !important;
}

:deep(.popper-count-popover .count-options) {
  display: flex !important;
  flex-direction: column !important;
  gap: 8px !important;
  width: 100% !important;
}

:deep(.popper-count-popover .count-btn) {
  width: 100% !important;
  height: 20px !important;
  padding: 0 !important;
  margin-bottom: 0 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}
.count-title {
  font-size: 12px;
  margin-bottom: 5px;
  display: block;
}
.count-options {
  display: flex;
  flex-wrap: wrap;
}
.count-btn {
  height: 20px;
  opacity: 1;
  border-radius: 6px;
  font-size: 12px;
  border: none;
  margin-bottom: 4px;
  display: flex;
  position: relative;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;

}

/* 悬停效果 */
.duration-btn:hover {
  background: #1aeeeb;
  color: #232533;
  transform: scale(1.02);
}
/* 优化 count-popover 样式 */
.count-popover {
  width: 60%;
  box-sizing: border-box;
}

.count-options {
  display: flex;
  flex-direction: column;
}

.el-button+.el-button{
  margin-left: 0px;
}

.el-popover.el-popper{
  min-width: 1px;
}
.duration-options {
  display: flex;
  flex-wrap: wrap;
}

.duration-btn {
  height: 20px;
  opacity: 1;
  border-radius: 6px;

  font-size: 12px;
  border: none;
  margin: 4px;
  display: flex;
  position: relative;

  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
    padding: 10px 15px;
}
.duration-btn-lang{
  padding: 10px 25px;
}

/* 悬停效果 */
.duration-btn:hover {
  background: #1aeeeb;
  color: #232533;
  transform: scale(1.02);
}
.duration-title {
  font-size: 12px;
  margin-bottom: 5px;
  display: block;
}
.digital-upload-row{
  width: 30%;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: wrap;
}
.digital-upload-row .digital-upload-card:last-child{
  margin-left: 10px;
}
.uploaded-audio-preview:last-child{
  margin-left: 10px;
}
.drama-idea-container {
  position: relative;
  width: 100%;
  overflow: hidden;
  background: transparent !important; /* 容器背景透明 */
}

.main-content {
  position: relative;
  z-index: 2;
  margin: 0 auto;
  color: white;
  transition: all 0.3s ease;
}

.input-area {
  width: 100%;

  padding: 10px;
  border: 1px solid;
  box-sizing: border-box;
  border-radius: 8px;
  border-image: linear-gradient(90deg, #fc00ff 0%, #0ad2df 100%) 1;
}


.input-box {
  position: relative;
  textarea {
    resize: none;
  }

}
.main-input-box{
    position: relative;
    textarea {
      resize: none;
    }
    width: 100%;
    background: rgba(24, 28, 36, 1);
        border-radius: 20px;
    //opacity: 0.8;
}
.idea-input {
  width: 100%;
  height: 100px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: none;
  color: var(--color-text-title);
  font-size: 16px;
  resize: vertical;
  outline: none;
  transition: all 0.3s ease;
}

.idea-input:focus {
  box-shadow: none;
  border: none;
}

.input-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.3s ease;
}

.tags {
  display: flex;
  gap: 6px;
  .tag {
    border-radius: 6px;
    background: var(--color-button-background-transparent);
    font-size: 12px;
    color: var(--color-text-title);
  }
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 20px;
}

.action-buttons .ai-btn {
  opacity: 1;
  background: linear-gradient(90deg, rgba(146, 254, 157, 1) 0%, rgba(0, 201, 255, 1) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-size: 14px;
  font-weight: 400;
  letter-spacing: 0px;
  color: rgba(146, 254, 157, 1);
  text-align: left;
  vertical-align: top;
  cursor: pointer;
}

.action-buttons .coin-btn {
  height: 29px;
  opacity: 1;
  background: rgba(26, 238, 243, 1);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 28.96px;
  color: rgba(26, 238, 243, 1);
  text-align: center;
}

.upload-btn {
  background: var(--color-button-background-transparent);
  color: white;
  padding: 8px 16px;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.create-btn {
  border-radius: 50px;
  background: var(--color-button-background-linear-green1);
  font-size: 14px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 10px;
  padding: 0px 10px;
  margin-right: 20px;
  min-height: 15px;
}

.char-counter {
  color: var(--color-text-title);
  font-size: 12px;
}

.input-box {
  display: flex;
  flex-direction: column;
}

.upload-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 80px;
  opacity: 1;
  border-radius: 10px;
  background: rgba(24, 28, 36, 1);
  margin: 0 0 10px 10px;
  border: 1px solid;
  box-sizing: border-box;
  border-image: linear-gradient(90deg, rgba(252, 0, 255, 1) 0%, rgba(10, 210, 223, 1) 100%) 1;
  cursor: pointer;
  
  &:hover {
    border-color: #00f2fe;
  }
}

.input-upload {
  display: flex;
  flex-direction: row;
  gap: 15px;
  align-items: flex-start;
  margin-top: 10px;
}

.tab-bar {
  display: flex;
  gap: 10px;
  width: 50%;
  overflow: hidden;
  transition: all 0.3s ease;
}

.tab-bar .tab-btn {
  opacity: 1;
  border-radius: 6px;
  border: 1px solid rgba(26, 238, 243, 1);
background: rgba(24, 28, 36, 1);
  color: #fff;
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 15px;
  margin-bottom: 10px;
}

.tab-bar .tab-btn.el-button--primary {
  background: linear-gradient(90deg, rgba(42,245,152,1) 0%, rgba(0,158,253,1) 100%);
  border: none;
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 12px;
  color: rgba(0, 0, 0, 1);
  text-align: left;
  vertical-align: top;
}

.upload-text {
  width: 64px;
  height: 24px;
  opacity: 1;
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 16px;
  background: linear-gradient(90deg, rgba(0, 219, 222, 1) 0%, rgba(252, 0, 255, 1) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-align: center;
  vertical-align: top;
}
.digital-upload-card{
    display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 80px;
  opacity: 1;
  border-radius: 10px;
  background: rgba(24, 28, 36, 1);
  margin: 0 0 10px 10px;
  border: 1px solid;
  box-sizing: border-box;
  border-image: linear-gradient(90deg, rgba(252, 0, 255, 1) 0%, rgba(10, 210, 223, 1) 100%) 1;
  cursor: pointer;
  
  &:hover {
    border-color: #00f2fe;
  }

}
.upload-area .plus, .digital-upload-card .plus {
  opacity: 1;
  font-size: 16px;
  background: linear-gradient(90deg, rgba(0, 219, 222, 1) 0%, rgba(252, 0, 255, 1) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

</style>