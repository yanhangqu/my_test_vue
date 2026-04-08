<template>
  <div class="ai-video-root-wrapper">
    <div class="ai-video-root">
      <div class="plot-generate page-container">
        <div class="main-layout">
          <div class="detail-scroll" @scroll="handleListScroll" @click="handleListClick">
            <div class="detail">
              <!-- 顶部视频卡片区，支持一行四个模块 -->
              <div class="video-card-list">
                <div
                  class="video-card-group"
                  v-for="(item, idx) in videoList"
                  :key="item.id || item.sourceId"
                >
                  <div class="video-card-info" v-if="item.type != 'digitalPerson'">
                    <span class="video-title">{{ formatPrompt(item.prompt) }}</span>
                    <span class="video-meta">
                      {{ getMediaTypeLabel(item.type) }}
                      {{ item.resolution }}&nbsp;&nbsp;&nbsp;&nbsp;
                      <template v-if="item.type != 'image'">
                        &nbsp;&nbsp;&nbsp;&nbsp;{{ item.duration }}
                      </template>
                    </span>
                  </div>
                  <div class="video-card-row">
                    <div
                      class="video-card"
                      v-for="(media, mIdx) in item.video"
                      :key="mIdx"
                      @mouseenter="handleMediaMouseEnter(idx, mIdx)"
                      @mouseleave="handleMediaMouseLeave"
                    >
                      <!-- 视频类型 -->
                      <template v-if="item.type === 'video'">
                        <video
                          v-if="media.url"
                          class="video-cover"
                          :src="media.url"
                          muted
                          preload="metadata"
                          @mouseenter="playVideo($event)"
                          @mouseleave="pauseVideo($event)"
                          @click="openMediaPreview(media.url, item.type, item.prompt)"
                          :poster="media.cover || defaultCover"
                        ></video>
                        <!-- 无URL/生成中：显示加载样式 -->
                        <div class="video-loading-container" v-else>
                          <div class="loading-spinner" v-if="media.status == 1">
                            <div class="spinner-ring"></div>
                          </div>
                          <div class="loading-text" v-if="media.status == 1">
                            视频生成中 {{ media.progress }}%
                          </div>
                          <!-- 显示进度条 -->
                          <div
                            class="loading-progress-bar"
                            v-if="media.status == 1 && media.progress != undefined"
                          >
                            <div
                              class="progress-fill"
                              :style="{ width: `${media.progress}%` }"
                            ></div>
                          </div>
                          <!-- 失败状态 -->
                          <div class="loading-failed" v-else-if="media.status == 3">
                            <el-icon><Warning /></el-icon>
                            <div class="failed-text">生成失败</div>
                          </div>
                        </div>
                      </template>

                      <!-- 图片类型 -->
                      <template v-else-if="item.type === 'image'">
                        <img
                          v-if="media.url"
                          class="image-cover"
                          :src="media.url"
                          :alt="item.prompt"
                          @click="openMediaPreview(media.url, item.type, item.prompt)"
                        />
                        <!-- 生成中状态 -->
                        <div class="image-loading-container" v-else>
                          <div class="loading-spinner" v-if="media.status == 1">
                            <div class="spinner-ring"></div>
                          </div>
                          <div class="loading-text" v-if="media.status == 1">
                            图片生成中 {{ media.progress }}%
                          </div>
                          <!-- 显示进度条 -->
                          <div
                            class="loading-progress-bar"
                            v-if="media.status == 1 && media.progress != undefined"
                          >
                            <div
                              class="progress-fill"
                              :style="{ width: `${media.progress}%` }"
                            ></div>
                          </div>
                          <!-- 失败状态 -->
                          <div class="loading-failed" v-else-if="media.status == 3">
                            <el-icon><Warning /></el-icon>
                            <div class="failed-text">生成失败</div>
                          </div>
                        </div>
                      </template>

                      <!-- 数字人类型 -->
                      <template v-else-if="item.type === 'digitalPerson'">
                        <div class="digital-person-container" v-if="media.url">
                          <video
                            class="digital-person-video"
                            :src="media.url"
                            preload="metadata"
                            @mouseenter="playVideo($event)"
                            @mouseleave="pauseVideo($event)"
                            @click="openMediaPreview(media.url, item.type, item.prompt)"
                            :poster="media.cover || defaultCover"
                          ></video>
                          <div class="digital-person-badge">数字人</div>
                        </div>
                        <!-- 生成中状态 -->
                        <div class="digital-person-loading-container" v-else>
                          <div class="loading-spinner" v-if="media.status == 1">
                            <div class="spinner-ring"></div>
                          </div>
                          <div class="loading-text" v-if="media.status == 1">
                            数字人生成中 {{ media.progress }}%
                          </div>
                          <!-- 显示进度条 -->
                          <div
                            class="loading-progress-bar"
                            v-if="media.status == 1 && media.progress != undefined"
                          >
                            <div
                              class="progress-fill"
                              :style="{ width: `${media.progress}%` }"
                            ></div>
                          </div>
                          <!-- 失败状态 -->
                          <div class="loading-failed" v-else-if="media.status == 3">
                            <el-icon><Warning /></el-icon>
                            <div class="failed-text">生成失败</div>
                          </div>
                        </div>
                      </template>

                      <!-- 默认类型 -->
                      <template v-else>
                        <div class="unknown-type-container">
                          <div class="unknown-icon">
                            <el-icon><QuestionFilled /></el-icon>
                          </div>
                          <div class="unknown-text">未知类型</div>
                        </div>
                      </template>

                      <!-- 单个媒体删除按钮 -->
                      <div
                        class="media-delete-btn"
                        v-if="hoveredMedia.idx === idx && hoveredMedia.mIdx === mIdx"
                      >
                        <el-button
                          class="download-single-btn"
                          @click.stop="downloadSingleMedia(idx, mIdx)"
                          type="primary"
                          circle
                          size="small"
                        >
                          <el-icon><Download /></el-icon>
                        </el-button>
                        <el-button
                          class="delete-single-btn"
                          @click.stop="deleteSingleMedia(idx, mIdx)"
                          type="danger"
                          circle
                          size="small"
                        >
                          <el-icon><Delete /></el-icon>
                        </el-button>
                      </div>
                    </div>
                  </div>
                  <div class="video-actions">
                    <el-button
                      class="edit-btn"
                      @click="editVideo(item.arr)"
                      :disabled="item.status === 1"
                    >
                      <SvgIcon name="aivideo-refresh" size="14"></SvgIcon>&nbsp;&nbsp;重新编辑
                    </el-button>
                    <el-button
                      class="delete-btn"
                      @click="deleteVideo(idx)"
                      :disabled="item.status === 1"
                    >
                      <SvgIcon name="aivideo-delete" size="14" />&nbsp;&nbsp;删除
                    </el-button>
                  </div>
                </div>
              </div>
              <!-- 没有更多数据提示 -->
              <div class="no-more-data" v-if="noMoreData && videoList.length <= 0">
                <div class="creative-prompt">
                  <div class="prompt-icon">🎬</div>
                  <div class="prompt-text">暂无更多作品</div>
                  <div class="prompt-subtext">快去新建属于你的创意吧</div>
                </div>
              </div>
            </div>
          </div>

          <!-- AI对话框组件 -->
          <AIChat
            ref="aiChatRef"
            title="恒星小助手（视频创作）"
            placeholder="需要帮忙写创意吗？可以告诉我风格、主题或场景哦～"
            :is-expanded="isAiChatShow"
            @collapsed="handleAiChatCollapsed"
            :context="{ type: 'video', scriptId: '' }"
          />
        </div>
      </div>
      <div
        class="drama-idea-container"
        :class="{ collapsed: isInputCollapsed }"
        @click="handleInputClick"
      >
        <Idea
          @ai-video-click="handleAiVideoClick"
          @creation-started="handleCreationStarted"
          @edit-item="handleEditItem"
          :edit-data="editData"
        />
      </div>
    </div>

    <!-- 添加弹窗 -->
    <div class="media-preview-modal" v-if="showMediaPreview" @click="closeMediaPreview">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <span class="modal-title">{{ previewMediaTitle }}</span>
          <el-button class="close-btn" @click="closeMediaPreview" circle size="small">
            <el-icon><Close /></el-icon>
          </el-button>
        </div>
        <div class="modal-body">
          <!-- 视频播放 -->
          <video
            v-if="previewMediaType === 'video' || previewMediaType === 'digitalPerson'"
            class="preview-video"
            :src="previewMediaUrl"
            controls
            autoplay
          ></video>
          <!-- 图片展示 -->
          <img
            v-else-if="previewMediaType === 'image'"
            class="preview-image"
            :src="previewMediaUrl"
            :alt="previewMediaTitle"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, watch, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import Idea from '@/components/ai-video/Idea.vue'
import AIChat from '@/components/AIChatMin.vue'
import SvgIcon from '@/components/SvgIcon.vue'
import { getGenerateStatus, getRolesList, deleteById, deleteByMediaId } from '@/api/video'
import defaultCover from '@/assets/images/aivideo/ai-video-default.png'
import { useUserStore } from '@/store/user'
import { useRouter } from 'vue-router'

const noMoreData = ref(true)
interface VideoItem {
  id?: number // 接口返回的任务ID（可选，优先用sourceId）
  sourceId: string | number // 任务唯一标识（用于查询/删除）
  prompt: string // 生成提示词
  resolution: string // 分辨率（如16:9 720p）
  duration: string // 时长（如5s）
  type: string // 类型（如video）
  progress?: number // 整体进度（1-99：进行中，100：完成）
  status: number // 1-进行中，2-成功，3-失败（接口返回的状态码）
  video: Array<{
    id: number // 视频子项ID
    url: string // 视频地址（空则未生成）
    cover?: string // 视频封面
    progress?: number // 子项进度
    status?: number // 子项状态（1-进行中，2-成功，3-失败）
  }>
  arr: Array<{}>
}

// AI对话框状态管理
const isAiChatShow = ref(false)
const aiChatRef = ref<InstanceType<typeof AIChat> | null>(null)

// 视频列表（接口数据存储）
const videoList = ref<VideoItem[]>([])
// 列表加载状态
const isLoading = ref(false)

// 控制输入框折叠状态
const isInputCollapsed = ref(true)

// 跟踪当前hover的媒体项
const hoveredMedia = ref<{ idx: number | null; mIdx: number | null }>({ idx: null, mIdx: null })

// 处理媒体项鼠标进入事件
const handleMediaMouseEnter = (idx: number, mIdx: number) => {
  hoveredMedia.value = { idx, mIdx }
}

// 处理媒体项鼠标离开事件
const handleMediaMouseLeave = () => {
  hoveredMedia.value = { idx: null, mIdx: null }
}

// 处理输入框点击事件
const handleInputClick = () => {
  isInputCollapsed.value = false
}

// 处理列表点击事件 - 修改为检查事件目标
const handleListClick = (event: Event) => {
  // 检查点击的目标是否是列表本身，而不是其子元素
  const target = event.target as HTMLElement
  const container = target.closest(
    '.video-card-group, .video-actions, .video-card-row, .video-card'
  )

  // 如果点击的是这些元素或其子元素，则不折叠输入框
  if (container) {
    // 不执行任何操作，保持当前状态
    return
  }

  // 只有点击列表空白区域时才折叠输入框
  isInputCollapsed.value = true
}

// ------------------------------
// 接口请求：初始化加载视频列表
// ------------------------------
const fetchVideoList = async () => {
  try {
    isLoading.value = true
    const params: any = {
      imageAndVideo: true
    }
    // 调用getRolesList接口拉取数据（假设接口返回格式：{ code: 0, data: VideoItem[], msg: '' }）
    const { code, info, msg } = await getRolesList(params)
    if (code == 0) {
      // 数据格式适配：确保字段与VideoItem对齐（若接口字段不同需映射）
      videoList.value = info.map((item: any) => ({
        id: item.id,
        sourceId: item.sourceId || item.id, // 优先用sourceId，无则用id
        prompt: item.prompt || '未命名',
        resolution: item.aspectRatio || '16:9',
        duration: item.duration || '未知时长',
        type: item.type || 'video',
        progress: item.progress || 0,
        status: item.status || 3, // 默认失败（避免空状态）
        video: (item.content || []).map((subItem: any) => ({
          id: subItem.id,
          url: subItem.url || '',
          cover: subItem.cover || '',
          progress: subItem.progress || 0,
          status: subItem.status || 3
        })),
        arr: item || {}
      }))
      // 加载完成后，若有进行中任务则启动轮询
      const hasPendingTasks = videoList.value.some(
        item => item.status === 1 || item.video.some(v => !v.url)
      )
      if (hasPendingTasks && !pagePollingTimer) {
        startPagePolling()
      }
      console.log('视频列表：', videoList.value)
    } else {
      ElMessage.error(`加载失败：${msg || '接口异常'}`)
    }
  } catch (error) {
    console.error('拉取视频列表失败:', error)
    ElMessage.error('网络异常，无法加载视频列表')
  } finally {
    isLoading.value = false
  }
}
// AI对话展开/收起
const handleAiVideoClick = () => {
  isAiChatShow.value = true
  setTimeout(() => {
    aiChatRef.value?.expand()
  }, 0)
}
const handleAiChatCollapsed = () => {
  isAiChatShow.value = false
}

// 视频播放/暂停
const playVideo = (e: Event) => {
  const video = e.target as HTMLVideoElement
  video.play().catch(err => console.log('视频播放失败:', err))
}
const pauseVideo = (e: Event) => {
  const video = e.target as HTMLVideoElement
  video.pause()
  video.currentTime = 0
}

// 轮询定时器
let pagePollingTimer: number | null = null

// 处理新任务创建
const handleCreationStarted = async (sourceId: number | string) => {
  try {
    // 1. 先查询任务初始状态
    const { info, msg, code } = await getGenerateStatus({ sourceId })
    console.log('任务初始状态:', info)
    if (code == 0) {
      // 2. 添加新任务到列表（标记为生成中）
      const newTask: VideoItem = {
        sourceId: Number(info.sourceId) || sourceId, // 转换为number类型
        prompt: info.prompt || ' ',
        type: info.type || 'video',
        resolution: info.aspectRatio || '16:9',
        duration: info.duration || '5s',
        progress: info.progress || 0,
        status: 1, // 1-进行中
        video: (info.content || []).map((item: any) => ({
          id: item.id || 0,
          url: item.url || '',
          cover: item.cover || '',
          status: item.status || 1, // 1-进行中
          progress: item.progress || 0
        })),
        arr: info || {}
      }
      videoList.value.push(newTask)
    }
  } catch (error) {
    ElMessage.error('获取任务数据失败')
  }

  // 3. 启动轮询（避免重复启动）
  if (!pagePollingTimer) {
    startPagePolling()
  }
}

// 核心：页面级轮询（只查询未完成任务）
const startPagePolling = () => {
  // 清除旧定时器（防止重复）
  if (pagePollingTimer) {
    clearInterval(pagePollingTimer)
  }

  // 每5秒轮询一次（根据需求调整频率）
  pagePollingTimer = window.setInterval(async () => {
    // 1. 筛选需要轮询的任务：status=1(进行中) 或 video有空白URL
    const pendingTasks = videoList.value.filter(
      item => item.status == 1 // || item.video.some(v => !v.url)
    )

    // 2. 无待处理任务：停止轮询
    if (pendingTasks.length === 0) {
      clearInterval(pagePollingTimer!)
      pagePollingTimer = null
      return
    }

    // 3. 逐个查询任务状态
    for (const task of pendingTasks) {
      try {
        const { info, msg, code } = await getGenerateStatus({ sourceId: task.sourceId })
        if (code == 0) {
          // 4. 更新任务状态和数据
          updateTaskStatus(task.sourceId, info)
        }
      } catch (error) {
        console.error(`查询任务${task.sourceId}失败:`, error)
      }
    }
  }, 20000)
}

// 更新任务状态和数据
const updateTaskStatus = (sourceId: string | number, res: any) => {
  const taskIndex = videoList.value.findIndex(item => item.sourceId === sourceId)
  if (taskIndex === -1) return

  const task = videoList.value[taskIndex]

  // 1. 更新进度（每次轮询自增1-3，最大到99）
  if (task.status === 1) {
    // 只有在进行中状态才更新进度
    if (task.progress !== undefined) {
      // 生成1-3之间的随机数作为进度增加值
      const increment = Math.floor(Math.random() * 3) + 1
      task.progress = Math.min(task.progress + increment, 99) // 每次随机增加1-3，更快达到99%
    } else {
      task.progress = Math.floor(Math.random() * 3) + 1 // 初始进度为1-3
    }
  }
  const progressCount = task.progress
  // 2. 更新视频URL和状态（接口返回完整内容时）
  if (res.content && res.content.length > 0) {
    task.video = res.content.map((item: any, index: number) => {
      // 基于任务整体进度，为每个子项添加不同的随机值（-5到+5之间的偏移）
      const randomOffset = Math.floor(Math.random() * 3)
      const subProgress = Math.min(progressCount + randomOffset, 99)
      console.log('任务进度：')
      return {
        id: item.id || 0,
        url: item.url || '',
        cover: item.cover || task.video[0]?.cover || '',
        status: item.status || 1, // 1-进行中
        progress: subProgress // 使用基于任务进度计算的子项进度
      }
    })
  }

  // 3. 判断任务整体状态
  let hasValidSuccess = false // 是否存在有效的成功项（status=2 且 url 不为空）
  let allFailed = true // 是否全部失败

  for (const media of task.video) {
    if (media.status === 2 && media.url) {
      hasValidSuccess = true // 存在有效成功项
      allFailed = false
    } else if (media.status !== 3) {
      allFailed = false // 只要有一个不是失败状态，就不算全部失败
    }
  }

  // 4. 根据判断结果更新任务状态
  if (hasValidSuccess) {
    task.status = 2 // 完成
    task.progress = 100 // 强制进度为100%

    // 避免重复弹窗：只有第一次成功时才弹窗
    //if (!task.hasNotifiedSuccess) {
      ElMessage.success(`任务「${task.prompt}」生成完成！`)
      //task.hasNotifiedSuccess = true // 标记已通知
    //}
  } else if (allFailed) {
    task.status = 3 // 失败
  } else {
    task.status = 1 // 仍在生成中
  }

  // 4. 触发Vue响应式更新
  videoList.value.splice(taskIndex, 1, { ...task })
}

// 组件卸载时清除定时器（防止内存泄漏）
onUnmounted(() => {
  if (scrollTimer) {
    clearTimeout(scrollTimer)
  }

  if (pagePollingTimer) {
    clearInterval(pagePollingTimer)
    pagePollingTimer = null
  }

  const dramaIdeaContainer = document.querySelector('.drama-idea-container')
  if (dramaIdeaContainer) {
    dramaIdeaContainer.removeEventListener('wheel', () => {})
  }

  // 保留原有的清理代码
  if (scrollTimer) {
    clearTimeout(scrollTimer)
  }

  if (pagePollingTimer) {
    clearInterval(pagePollingTimer)
    pagePollingTimer = null
  }
})

// 添加编辑数据的响应式引用
const editData = ref<any>(null)

// 编辑/删除视频
const editVideo = (item: VideoItem) => {
  if (item.status === 1) {
    // 1-进行中
    ElMessage.warning('生成中，暂不支持编辑')
    return
  }
  console.log('编辑视频', item)
  // 设置编辑数据
  editData.value = {
    ...item,
    // 数字人和图片类型可能需要额外的数据
    ...(item.type === 'digitalPerson' && {
      mode: 'normal' // 默认模式
    })
  }

  // 触发编辑事件
  handleEditItem(editData.value)

  // 展开输入框
  isInputCollapsed.value = false
}

// 处理编辑项目事件
const handleEditItem = (item: any) => {
  // 将编辑数据传递给Idea组件
  editData.value = item
}

// 添加下载单个媒体项的函数
/*const downloadSingleMedia = async (idx: number, mIdx: number) => {
  const item = videoList.value[idx]
  const media = item.video[mIdx]

  if (!media.url) {
    ElMessage.warning('媒体文件尚未生成完成，无法下载')
    return
  }

  try {
    // 调用下载接口
    //const response = await downloadByMediaId({ mediaId: media.id });

    // 创建下载链接
    const link = document.createElement('a')
    link.href = media.url
    link.download = `${item.prompt || 'media'}_${mIdx}.${item.type === 'image' ? 'jpg' : 'mp4'}`
    link.click()

    ElMessage.success('开始下载...')
  } catch (error) {
    console.error('下载失败:', error)
    ElMessage.error('下载失败')
  }
}*/

const downloadSingleMedia = async (idx: number, mIdx: number) => {
  const item = videoList.value[idx]
  const media = item.video[mIdx]

  if (!media.url) {
    ElMessage.warning('媒体文件尚未生成完成，无法下载')
    return
  }

  try {
    ElMessage.info('正在准备下载...')

    // 1. 使用 fetch 获取资源
    const response = await fetch(media.url)

    // 检查响应是否成功
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    // 2. 将响应内容转换为 Blob 对象
    // 根据 item.type 动态设置 MIME 类型，增强兼容性
    const mimeType = item.type === 'image' ? 'image/jpeg' : 'video/mp4'
    const blob = await response.blob()

    // 3. 创建一个临时的 URL 指向这个 Blob 对象
    const url = window.URL.createObjectURL(blob)

    // 4. 创建 <a> 标签并触发下载
    const link = document.createElement('a')
    link.href = url
    // 构建文件名
    const fileName = `${item.prompt || 'media'}_${mIdx}.${item.type === 'image' ? 'jpg' : 'mp4'}`
    link.download = fileName

    // 模拟点击
    document.body.appendChild(link)
    link.click()

    // 5. 清理
    document.body.removeChild(link) // 从页面中移除 <a> 标签
    window.URL.revokeObjectURL(url) // 释放临时 URL

    ElMessage.success(`开始下载: ${fileName}`)
  } catch (error) {
    console.error('下载失败:', error)
    ElMessage.error('下载失败，请检查网络或文件链接是否有效。')
  }
}

// 删除单个媒体项
const deleteSingleMedia = async (idx: number, mIdx: number) => {
  const item = videoList.value[idx]
  const media = item.video[mIdx]

  try {
    await ElMessageBox.confirm('确定要删除这个媒体文件吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const { info, msg, code } = await deleteByMediaId({ id: media.id })

    if (code == 0) {
      // 从列表中移除该媒体项
      item.video.splice(mIdx, 1)

      // 如果该任务下没有媒体项了，删除整个任务
      if (item.video.length === 0) {
        videoList.value.splice(idx, 1)
      }

      ElMessage.success('删除成功')
    } else {
      ElMessage.error('删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

const deleteVideo = async idx => {
  const item = videoList.value[idx]

  try {
    await ElMessageBox.confirm('确定要删除这个作品吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const { info, msg, code } = await deleteById({ sourceId: item.sourceId })

    if (code == 0) {
      videoList.value.splice(idx, 1)
      ElMessage.success('删除成功')
    } else {
      ElMessage.error('删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 添加获取媒体类型标签的函数
const getMediaTypeLabel = (type: string) => {
  switch (type) {
    case 'video':
      return '视频'
    case 'image':
      return '图片'
    case 'digitalPerson':
      return '数字人'
    default:
      return '媒体'
  }
}

// 添加滚动相关的响应式变量
const lastScrollTop = ref(0)
const isAtBottom = ref(false)
let scrollTimer: number | null = null

// 处理列表滚动事件
const handleListScroll = (event: Event) => {
  const target = event.target as HTMLElement
  const currentScrollTop = target.scrollTop
  const maxScrollTop = target.scrollHeight - target.clientHeight

  // 清除之前的定时器
  if (scrollTimer) {
    clearTimeout(scrollTimer)
  }

  // 检查是否滚动到底部附近
  if (maxScrollTop - currentScrollTop <= 20) {
    isAtBottom.value = false
    // 立即折叠输入框
    isInputCollapsed.value = false
  } else {
    isAtBottom.value = true
    // 不在底部时保持展开
    isInputCollapsed.value = true
  }

  // 设置定时器，在滚动停止后检查是否需要保持展开状态
  scrollTimer = window.setTimeout(() => {
    // 如果不在底部且当前是折叠状态，则展开
    if (!isAtBottom.value && isInputCollapsed.value) {
      isInputCollapsed.value = true
    }
  }, 150)

  // 更新最后滚动位置
  lastScrollTop.value = currentScrollTop
}

const userStore = useUserStore()
const router = useRouter()
// 初始化时启动轮询（处理页面刷新后仍在生成的任务）
onMounted(() => {
  const hasPendingTasks = videoList.value.some(
    item => item.status === 1 || item.video.some(v => !v.url)
  )
  if (hasPendingTasks) {
    startPagePolling()
  }
  fetchVideoList()

  const dramaIdeaContainer = document.querySelector('.drama-idea-container')
  const detailScroll = document.querySelector('.detail-scroll')

  if (dramaIdeaContainer && detailScroll) {
    // 监听滚轮事件
    const handleWheel = (event: WheelEvent) => {
      // 阻止默认行为
      event.preventDefault()

      // 将滚动事件传递给 detail-scroll 元素
      detailScroll.scrollBy({
        top: event.deltaY,
        behavior: 'auto'
      })
    }

    // 只在左右两侧padding区域添加滚轮监听
    dramaIdeaContainer.addEventListener('wheel', handleWheel, { passive: false })
  }

  // 初始化时展开输入框
  setTimeout(() => {
    isInputCollapsed.value = false
  }, 100)
})
// 添加格式化prompt的函数
const formatPrompt = (prompt: string): string => {
  if (!prompt) return ''
  return prompt.length > 20 ? prompt.substring(0, 20) + '...' : prompt
}

// 添加响应式变量用于控制弹窗
const showMediaPreview = ref(false)
const previewMediaUrl = ref('')
const previewMediaType = ref('')
const previewMediaTitle = ref('')

// 添加打开媒体预览的方法
const openMediaPreview = (mediaUrl: string, mediaType: string, title: string) => {
  if (!mediaUrl) {
    ElMessage.warning('媒体文件尚未生成完成')
    return
  }

  previewMediaUrl.value = mediaUrl
  previewMediaType.value = mediaType
  previewMediaTitle.value = title
  showMediaPreview.value = true
  document.body.style.overflow = 'hidden' // 防止背景滚动
}

// 添加关闭媒体预览的方法
const closeMediaPreview = () => {
  showMediaPreview.value = false
  document.body.style.overflow = '' // 恢复背景滚动
}
</script>
<style lang="scss" scoped>
// 新增根节点样式，确保子元素布局正常
.ai-video-root {
  min-height: 100vh;
  overflow-x: hidden;
}

.drama-idea-container {
  position: fixed;
  bottom: 20px;
  left: 0;
  right: 0;
  z-index: 1000; /* 提高层级确保在最上层 */
  background: transparent;
  padding: 0 20px;
  box-sizing: border-box;
  transition: all 0.3s ease;
  pointer-events: none; /* 默认不响应事件 */

  /* 主内容区域居中显示，视觉上实现"漏出"效果 */
  :deep(.main-content) {
    max-width: 40%; /* 初始化时更大 */
    margin: 0 auto;
    pointer-events: auto;
    //transition: all 0.3s ease; /* 添加过渡动画 */
  }

  /* 折叠状态样式 */
  &.collapsed {
    opacity: 0.7;

    :deep(.main-input-box) {
      transform: scale(0.65);
      transform-origin: bottom center;
    }

    :deep(.tab-bar) {
      opacity: 0;
      height: 0;
      overflow: hidden;
      margin: 0;
      padding: 0;
    }

    :deep(.input-box-prompt) {
      width: 100%;
      //margin-left: 45%;
    }

    :deep(.idea-input) {
      font-size: 20px;
      color: var(--color-text-title); /* 设置字体为白色 */

      /* 设置placeholder颜色为白色 */
      &::placeholder {
        color: var(--color-text-title);
        opacity: 0.9; /* 确保完全不透明 */
      }

      /* 兼容不同浏览器的placeholder样式 */
      &::-webkit-input-placeholder {
        color: var(--color-text-title);
      }

      &::-moz-placeholder {
        color: var(--color-text-title);
        opacity: 0.9;
      }

      &:-ms-input-placeholder {
        color: var(--color-text-title);
      }
    }

    :deep(.music-idea-text) {
      font-size: 20px;
    }

    :deep(.idea-input) {
      margin-left: 10px;
    }

    :deep(.input-footer) {
      opacity: 0;
      height: 0;
      overflow: hidden;
      padding: 0;
      margin: 0;
    }
  }
}
.plot-generate {
  .main-layout {
    position: relative;
    height: 100vh;
    display: flex;
    flex-direction: column;
  }

  .detail-scroll {
    flex: 1 1 auto;
    overflow-y: auto;
    padding-bottom: 220px; /* 留出底部空间，避免内容被遮挡 */
    position: relative;
    z-index: 1; /* 确保 detail-scroll 在 drama-idea-container 上方 */
    .no-more-data {
      text-align: center;
      padding: 40px 20px;
      color: #999;
      font-size: 14px;

      .creative-prompt {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;

        .prompt-icon {
          font-size: 48px;
          margin-bottom: 15px;
          animation: pulse 2s infinite;
        }

        .prompt-text {
          font-size: 18px;
          color: #1aeeeb;
          margin-bottom: 8px;
          font-weight: 500;
        }

        .prompt-subtext {
          font-size: 14px;
          color: #aaa;
        }
      }
    }

    @keyframes pulse {
      0% {
        transform: scale(1);
      }
      50% {
        transform: scale(1.1);
      }
      100% {
        transform: scale(1);
      }
    }
  }

  /* 其他原有样式保持不变 */
  .nav {
    display: flex;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 45px;
    .left-info {
      display: flex;
      gap: 20px;
      align-items: center;
      :deep(.el-form-item) {
        margin-bottom: 0;
      }
      .upload-btn {
        background: var(--color-button-background-linear-brightpink);
      }
    }
  }

  .main-layout {
    .detail {
      font-size: 18px;
      .tab {
        margin-bottom: 20px;
        :deep(.radio-button-group) {
          gap: 0;
          .radio-btn {
            width: 250px;
            height: 50px;
            font-size: 14px;
            border-radius: 0;
            &.active,
            &:hover {
              background: var(--color-button-background-linear-mintblue);
            }
          }
        }
        :deep(.el-button + .el-button) {
          margin-left: 0;
        }
      }
      .name-box {
        span {
          margin-right: 10px;
        }
      }
      .video-card-list {
        display: flex;
        flex-direction: column;
        gap: 40px;
        margin-bottom: 32px;
        justify-content: flex-start;
        position: relative;
      }
      .video-card-group {
        width: 100%;
        padding-left: 40px;
      }
      .video-card-info {
        width: 50%;
        margin-left: 15%;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        margin-bottom: 5px;
        display: flex; // 添加：确保子元素水平排列
        white-space: nowrap; // 添加：防止换行
        .video-loading {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #1aeeeb;
          font-size: 12px;

          .loading-icon {
            animation: rotating 1s linear infinite;
          }

          @keyframes rotating {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }
        }
      }
      .video-title {
        display: inline-block;
        text-overflow: ellipsis;
        max-width: 250px;
        font-size: 13px;
        font-weight: 400;
        // color: #1aeeeb;
        letter-spacing: 0px;
        line-height: 28px;
        flex-shrink: 0;
        white-space: nowrap; // 添加：防止换行
        overflow: hidden; // 添加：隐藏溢出内容
      }
      .video-meta {
        font-size: 11px;

        color: #fff;
        margin-left: 16px;
        letter-spacing: 0px;
        line-height: 28px;
        flex-shrink: 0;
        white-space: nowrap; // 添加：防止换行
      }
      .video-card-row {
        display: flex;
        gap: 2px;
        margin-bottom: 0;
        justify-content: flex-start;
        flex-wrap: wrap;
        margin-left: 15%;
      }
      .video-card {
        width: 260px;
        height: 160px;
        background: #232533;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        box-sizing: border-box;
      }
      .video-cover {
        width: 260px;
        height: 160px;
        object-fit: cover;
        border-radius: 10px;
        background: #181c24;
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
        cursor: pointer;
        transition: box-shadow 0.2s;
      }
      // 核心：视频生成中样式
      .video-loading-container {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: #181c24;
        border-radius: 10px;
        padding: 20px;
        box-sizing: border-box;
        position: relative;
      }

      // 加载动画 - 圆环旋转
      .loading-spinner {
        width: 40px;
        height: 40px;
        margin-bottom: 15px;
        position: relative;

        .spinner-ring {
          width: 100%;
          height: 100%;
          border: 3px solid rgba(26, 238, 235, 0.2);
          border-top: 3px solid #1aeeeb;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
      }

      .loading-text {
        color: #fff;
        font-size: 12px;
        margin-bottom: 15px;
      }

      // 进度条样式
      .loading-progress-bar {
        width: 80%;
        height: 6px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 3px;
        overflow: hidden;

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #1aeeeb, #00c6ff);
          border-radius: 3px;
          transition: width 0.3s ease;
        }
      }
      .video-card {
        width: 260px;
        height: 160px;
        background: #232533;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        box-sizing: border-box;
      }

      .video-cover,
      .image-cover,
      .digital-person-video {
        width: 260px;
        height: 160px;
        object-fit: cover;
        border-radius: 10px;
        background: #181c24;
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
      }

      .video-cover,
      .digital-person-video {
        cursor: pointer;
        transition: box-shadow 0.2s;
      }

      .video-cover:hover,
      .digital-person-video:hover {
        box-shadow: 0 4px 24px rgba(26, 238, 235, 0.3);
      }

      .image-cover {
        cursor: default;
      }

      // 数字人容器
      .digital-person-container {
        position: relative;
        width: 100%;
        height: 100%;

        .digital-person-video {
          width: 100%;
          height: 100%;
        }

        .digital-person-badge {
          position: absolute;
          top: 8px;
          right: 8px;
          background: rgba(26, 238, 235, 0.8);
          color: #000;
          font-size: 12px;
          padding: 2px 6px;
          border-radius: 4px;
          font-weight: bold;
        }
      }

      // 图片加载容器
      .image-loading-container,
      .digital-person-loading-container {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: #181c24;
        border-radius: 10px;
        padding: 20px;
        box-sizing: border-box;
      }

      // 未知类型容器
      .unknown-type-container {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: #181c24;
        border-radius: 10px;
        padding: 20px;
        box-sizing: border-box;

        .unknown-icon {
          font-size: 32px;
          color: #999;
          margin-bottom: 10px;
        }

        .unknown-text {
          color: #999;
          font-size: 14px;
        }
      }

      // 核心：视频生成中样式
      .video-loading-container {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: #181c24;
        border-radius: 10px;
        padding: 20px;
        box-sizing: border-box;
        position: relative;
      }

      // 加载动画 - 圆环旋转
      .loading-spinner {
        width: 40px;
        height: 40px;
        margin-bottom: 15px;
        position: relative;

        .spinner-ring {
          width: 100%;
          height: 100%;
          border: 3px solid rgba(26, 238, 235, 0.2);
          border-top: 3px solid #1aeeeb;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
      }

      .loading-text {
        color: #fff;
        font-size: 12px;
        margin-bottom: 15px;
      }

      // 进度条样式
      .loading-progress-bar {
        width: 80%;
        height: 6px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 3px;
        overflow: hidden;

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #1aeeeb, #00c6ff);
          border-radius: 3px;
          transition: width 0.3s ease;
        }
      }
      // 失败状态样式
      .loading-failed {
        display: flex;
        flex-direction: column;
        align-items: center;
        color: #ff4d4f;

        .el-icon {
          font-size: 24px;
          margin-bottom: 8px;
        }

        .failed-text {
          font-size: 12px;
        }
      }
      .video-cover:hover {
        box-shadow: 0 4px 24px rgba(26, 238, 235, 0.3);
      }

      // 单个媒体删除按钮
      .media-delete-btn {
        position: absolute;
        bottom: 5px;
        right: 5px;
        z-index: 10;
      }

      .delete-single-btn {
        background: rgba(255, 0, 0, 0.7);
        border: none;
        &:hover {
          background: rgba(255, 0, 0, 0.9);
        }
      }
      .download-single-btn {
        background: #00c6ff;
        border: none;
        &:hover {
          background: #00c6ff;
        }
      }
      .video-actions {
        display: flex;
        flex-direction: row;
        gap: 3px;
        width: 50%;
        margin: 10px 0 0 15%;
      }
      .edit-btn {
        background: #232533;
        color: #fff;
        border-radius: 8px;
        border: 1px solid #3a3f5c;
        padding: 8px 15px;
        font-size: 12px;
        display: flex;
        align-items: center;
        gap: 2px;
        box-shadow: none;
        width: 80px;
        height: 25px;
        opacity: 1;
        border-radius: 6px;
        background: rgba(255, 255, 255, 0.1);
      }
      .delete-btn {
        background: #232533;
        color: #fff;
        border-radius: 8px;
        border: 1px solid #3a3f5c;
        padding: 8px 15px;
        font-size: 12px;
        display: flex;
        align-items: center;
        gap: 2px;
        box-shadow: none;
        height: 25px;
        opacity: 1;
        border-radius: 6px;
        background: rgba(255, 255, 255, 0.1);
        &:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      }
      .edit-btn:hover,
      .delete-btn:hover {
        //background: #1aeeeb;
        //color: #232533;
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

// 添加弹窗样式
.media-preview-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;

  .modal-content {
    background: #232533;
    border-radius: 10px;
    max-width: 90%;
    max-height: 90%;
    overflow: hidden;

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 15px 20px;
      border-bottom: 1px solid #3a3f5c;

      .modal-title {
        color: #fff;
        font-size: 16px;
        font-weight: 500;
      }

      .close-btn {
        background: rgba(255, 255, 255, 0.1);
        border: none;
        color: #fff;

        &:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      }
    }

    .modal-body {
      padding: 20px;
      display: flex;
      justify-content: center;
      align-items: center;

      .preview-video,
      .preview-image {
        max-width: 100%;
        max-height: 70vh;
      }

      .preview-video {
        outline: none;
      }
    }
  }
}
</style>
