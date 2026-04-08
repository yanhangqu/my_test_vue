<template>
  <div class="ai-music-root">
    <div class="plot-generate page-container">
      <div class="main-layout">
        <div
          class="detail-scroll"
          ref="scrollContainer"
          @scroll="handleScroll"
          @click="handleListClick"
        >
          <div class="detail">
            <!-- 音乐创作区域 -->
            <div class="music-card-list">
              <div class="music-card-item" v-for="(item, idx) in musicList" :key="idx">
                <div class="music-card-header">
                  <div class="music-cover-wrapper">
                    <!-- 每个音乐项：封面 + 标题 垂直容器 -->
                    <div class="music-item-group" v-for="(c, k) in item.music" :key="k">
                      <!-- 封面部分 -->
                      <div class="music-cover">
                        <SvgIcon name="aimusic-bg" size="160" class="music-bg" />
                        <div
                          class="album-cover"
                          :class="{ playing: isPlaying && currentMusic === c }"
                        >
                          <img
                            :src="c?.cover || '/default-cover.jpg'"
                            alt="Album Cover"
                            class="cover-image"
                          />
                        </div>

                        <!-- 播放按钮 -->
                        <div
                          class="play-btn"
                          @click="togglePlay(c.url, c)"
                          v-if="item.status == 'succeeded' || c.url"
                        >
                          <SvgIcon
                            :name="
                              isPlaying && currentMusic === c ? 'aimusic-pause' : 'aimusic-play'
                            "
                            size="24"
                          />
                        </div>

                        <!-- 失败状态 -->
                        <div class="music-cover-mask failed" v-else-if="item.status == 'failed'">
                          <el-icon class="failed-icon"><Warning /></el-icon>
                          <div class="mask-text">生成失败</div>
                        </div>

                        <!-- 遮罩层（生成中状态） -->
                        <div class="music-cover-mask" v-else>
                          <div class="loading-spinner"></div>
                          <div class="mask-text">生成中</div>
                        </div>
                      </div>
                      <!-- 添加下载按钮 -->
                      <!-- 下载按钮 -->
                      <div class="download-btn">
                        <el-button
                          class="download-single-btn"
                          @click.stop="downloadMusic(c)"
                          circle
                        >
                          <el-icon><Download /></el-icon>
                        </el-button>
                      </div>
                      <!-- 标题部分 -->
                      <div class="title-btn">
                        {{ c.title }}
                      </div>
                    </div>
                  </div>

                  <div class="music-info">
                    <div class="music-description">
                      <span class="desc-label"> </span>
                      <span class="desc-content">{{ item.date }}</span>
                    </div>
                    <div class="music-description">
                      <span class="desc-label">类型：</span>
                      <span class="desc-content">{{ item.type }}</span>
                    </div>
                    <div class="music-description">
                      <span class="desc-label">歌词描述：</span>
                      <span class="desc-content">{{ item.lyricDesc }}</span>
                    </div>
                    <div class="music-description">
                      <span class="desc-label">歌曲描述：</span>
                      <span class="desc-content">{{ item.songDesc }}</span>
                    </div>
                  </div>

                  <div class="handle-box">
                    <el-button
                      class="delete-btn"
                      :disabled="item.status != 'succeeded' && item.status != 'failed'"
                      @click="deleteMusic(idx)"
                    >
                      <SvgIcon name="aivideo-delete" size="16" />
                    </el-button>

                    <el-button
                      class="edit-btn"
                      :disabled="item.status != 'succeeded' && item.status != 'failed'"
                      @click="editMusic(item)"
                    >
                      <el-icon :size="20" color="#fff">
                        <Edit />
                      </el-icon>
                    </el-button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 加载更多提示 -->
            <div class="loading-more" v-if="loadingMore">
              <div class="loading-spinner"></div>
              <span>加载中...</span>
            </div>

            <!-- 没有更多数据提示 -->
            <div class="no-more-data" v-if="noMoreData && musicList.length <= 0">
              <div class="creative-prompt">
                <div class="prompt-icon">🎵</div>
                <div class="prompt-text">暂无更多作品</div>
                <div class="prompt-subtext">快去创作属于你的音乐吧</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 音频播放器（隐藏） -->
        <audio ref="audioPlayer" @ended="onAudioEnded"></audio>

        <!-- AI对话框组件 -->
        <AIChat
          ref="aiChatRef"
          title="恒星小助手（歌词创作）"
          placeholder="需要帮忙写歌词吗？可以告诉我风格（如流行/民谣）、主题（如爱情/青春）哦～"
          :is-expanded="isAiChatShow"
          @collapsed="handleAiChatCollapsed"
          :context="{ type: 'lyric', scriptId: '' }"
        />
      </div>
    </div>
    <div
      class="drama-idea-container"
      :class="{ collapsed: isInputCollapsed }"
      @click="handleInputClick"
    >
      <MusicIdea
        @music-created="handleMusicCreated"
        @ai-lyric-click="handleAiLyricClick"
        :initial-data="editData"
        ref="musicIdeaRef"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, nextTick, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit } from '@element-plus/icons-vue'
import AIChat from '@/components/AIChatMin.vue'
import MusicIdea from '@/components/ai-music/MusicIdea.vue'
import SvgIcon from '@/components/SvgIcon.vue'
import { getRolesList, deleteById, getGenerateStatus } from '@/api/music'
import { useUserStore } from '@/store/user'
import { useRouter } from 'vue-router'

// AI对话框状态管理
const isAiChatShow = ref(false)
const aiChatRef = ref<InstanceType<typeof AIChat> | null>(null)

// 轮询定时器
let pagePollingTimer: number | null = null

// 音乐列表数据
const musicList = ref([])

// 音频播放器引用
const audioPlayer = ref<HTMLAudioElement | null>(null)

// 音乐创作组件引用
const musicIdeaRef = ref<InstanceType<typeof MusicIdea> | null>(null)

// 播放状态管理
const isPlaying = ref(false)
const currentMusic = ref(null)

// 分页相关状态
const currentPage = ref(1)
const pageSize = ref(20000)
const total = ref(0)
const loadingMore = ref(false)
const noMoreData = ref(false)
const scrollContainer = ref<HTMLElement | null>(null)

const userStore = useUserStore()
const router = useRouter()
// 控制输入框折叠状态
const isInputCollapsed = ref(true)

// 添加滚动相关的响应式变量
let scrollTimer: number | null = null

// 编辑数据
const editData = ref({
  prompt: '',
  description: '',
  type: '',
  referenceFile: ''
})

// 处理输入框点击事件
const handleInputClick = (event: Event) => {
  // 检查点击的目标是否是输入框内部元素
  const target = event.target as HTMLElement
  const container = target.closest('.main-content')

  // 如果点击的是输入框内容区域，则展开输入框
  if (container) {
    isInputCollapsed.value = false
  }
}

// 处理列表点击事件 - 修改为检查事件目标
const handleListClick = (event: Event) => {
  // 检查点击的目标是否是列表本身，而不是其子元素
  const target = event.target as HTMLElement
  const container = target.closest(
    '.music-card-item, .music-card-header, .music-cover-wrapper, .music-item-group'
  )

  // 如果点击的是这些元素或其子元素，则不折叠输入框
  if (container) {
    // 不执行任何操作，保持当前状态
    return
  }

  // 只有点击列表空白区域时才折叠输入框
  isInputCollapsed.value = true
}

// 添加滚动方向跟踪变量
const lastScrollTop = ref(0)
const isScrollingDown = ref(false)

// 处理滚动事件（用于分页和输入框控制）
const handleScroll = () => {
  if (!scrollContainer.value) return

  const { scrollTop, scrollHeight, clientHeight } = scrollContainer.value
  const threshold = 100

  // 检查是否滚动到底部附近（用于分页）
  if (scrollTop + clientHeight >= scrollHeight - threshold) {
    loadMore()
    // 滚动到底部时展开输入框
    isInputCollapsed.value = false
  } else {
    // 不在底部时收起输入框
    isInputCollapsed.value = true
  }

  // 更新最后滚动位置
  lastScrollTop.value = scrollTop

  // 清除之前的定时器
  if (scrollTimer) {
    clearTimeout(scrollTimer)
  }
}

// 加载更多数据
const loadMore = () => {
  if (loadingMore.value || noMoreData.value) return

  currentPage.value++
  fetchMusicList(currentPage.value, true)
}

// 处理新创建的音乐
const handleMusicCreated = newMusicItem => {
  musicList.value.push(newMusicItem)
  // 3. 启动轮询（避免重复启动）
  if (!pagePollingTimer) {
    startPagePolling()
  }
}

// 核心：页面级轮询（只查询未完成任务）
const startPagePolling = () => {
  console.log('开始页面级轮询')
  // 清除旧定时器（防止重复）
  if (pagePollingTimer) {
    clearInterval(pagePollingTimer)
  }

  // 每20秒轮询一次（根据需求调整频率）
  pagePollingTimer = window.setInterval(async () => {
    // 1. 筛选需要轮询的任务：status不是succeeded 或 music有空白URL
    const pendingTasks = musicList.value.filter(
      item => item.status != 'succeeded' || item.music.some(m => !m.url)
    )

    // 2. 无待处理任务：停止轮询
    if (pendingTasks.length === 0) {
      clearInterval(pagePollingTimer!)
      pagePollingTimer = null
      return
    }

    // 3. 收集所有待处理任务的ID
    const ids = pendingTasks.map(task => task.id)
    // 4. 批量查询任务状态
    try {
      const { info, msg, code } = await getGenerateStatus({
        ids: ids
      })
      if (code == 0) {
        // 5. 更新所有任务状态和数据
        info.forEach((item: any) => {
          updateTaskStatus(item.id, item)
        })
      }
    } catch (error) {
      console.error('批量查询任务状态失败:', error)
    }
  }, 10000)
}

// 更新任务状态和数据
const updateTaskStatus = (sourceId: string | number, res: any) => {
  const taskIndex = musicList.value.findIndex(item => item.id === sourceId)
  if (taskIndex === -1) return

  const task = musicList.value[taskIndex]

  // 更新音乐URL和状态（接口返回完整内容时）
  if (res.result && res.result.length > 0) {
    task.music = res.result.map((item: any, index: number) => ({
      url: item.url || '',
      cover: 'https://hengxingtob-1334750363.cos.ap-beijing.myqcloud.com/default-music.png',
      title: item.name || `歌曲${index + 1}`
    }))
  }

  // 判断任务整体状态
  const hasUrl = task.music.some(m => m.url)

  if (res.status === 'failed' || res.status === 3) {
    // 失败
    task.status = 'failed'
    //ElMessage.error(`任务「${task.lyricDesc}」生成失败！`)
  } else if (res.status === 'succeeded' || hasUrl) {
    // 完成
    task.status = 'succeeded'
    //ElMessage.success(`任务「${task.lyricDesc}」生成完成！`)
  } else {
    // 仍在生成中
    task.status = 'pending'
  }

  // 触发Vue响应式更新
  musicList.value.splice(taskIndex, 1, { ...task })
}

// 编辑音乐
const editMusic = item => {
  editData.value = {
    prompt: item.lyricDesc || '',
    description: item.songDesc || '',
    type:
      item.type == '歌曲'
        ? { value: 'normal', label: '歌曲' }
        : { value: 'master', label: '纯音乐' },
    referenceFile: item.referenceFile || ''
  }

  if (musicIdeaRef.value && typeof musicIdeaRef.value.setEditData === 'function') {
    musicIdeaRef.value.setEditData(editData.value)
  }

  // 展开输入框
  isInputCollapsed.value = false
}

// 删除音乐
const deleteMusic = async idx => {
  const item = musicList.value[idx]

  try {
    await ElMessageBox.confirm('确定要删除这个音乐作品吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const { info, msg, code } = await deleteById({ id: item.id })

    if (code == 0 && info == true) {
      musicList.value.splice(idx, 1)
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

// 切换播放/暂停
const togglePlay = (url: string, musicItem: any) => {
  if (!url) {
    ElMessage.warning('音乐地址无效')
    return
  }

  try {
    if (audioPlayer.value) {
      if (currentMusic.value === musicItem && isPlaying.value) {
        audioPlayer.value.pause()
        isPlaying.value = false
      } else {
        audioPlayer.value.src = url
        audioPlayer.value
          .play()
          .then(() => {
            currentMusic.value = musicItem
            isPlaying.value = true
          })
          .catch(error => {
            console.error('播放失败:', error)
            ElMessage.error('音乐播放失败')
          })
      }
    }
  } catch (error) {
    console.error('播放音乐时出错:', error)
    ElMessage.error('播放音乐时出错')
  }
}

// 音频播放结束处理
const onAudioEnded = () => {
  isPlaying.value = false
  currentMusic.value = null
}

// 接收MusicIdea的"AI写歌词"点击事件，显示AI对话框
const handleAiLyricClick = () => {
  isAiChatShow.value = true
  nextTick(() => {
    aiChatRef.value?.expand()
  })
}

// 接收AI对话框的"收起"事件，同步状态
const handleAiChatCollapsed = () => {
  isAiChatShow.value = false
}

// 获取音乐列表数据
const fetchMusicList = async (page = 1, append = false) => {
  if (loadingMore.value && append) return

  try {
    if (append) {
      loadingMore.value = true
    }

    const { info, msg, code } = await getRolesList({
      page: page,
      pageSize: pageSize.value
    })

    if (code == 0) {
      const records = info.records || []
      total.value = info.total || 0

      if (append) {
        const newItems = records.map(item => ({
          id: item.id,
          status: item.status,
          date: item.createTime ? formatDate(item.createTime) : '未知时间',
          type: item.musicType === 0 ? '歌曲' : '纯音乐',
          lyricDesc: item.prompt || '暂无歌词描述',
          songDesc: item.description || '暂无歌曲描述',
          referenceFile: item.referenceFile || '',
          music: processMusicResult(item.result || [])
        }))
        musicList.value = [...musicList.value, ...newItems]
        noMoreData.value = musicList.value.length >= total.value
      } else {
        musicList.value = records.map(item => ({
          id: item.id,
          status: item.status,
          date: item.createTime ? formatDate(item.createTime) : '未知时间',
          type: item.musicType === 0 ? '歌曲' : '纯音乐',
          lyricDesc: item.prompt || '暂无歌词描述',
          referenceFile: item.referenceFile || '',
          songDesc: item.description || '暂无歌曲描述',
          music: processMusicResult(item.result || [])
        }))
        noMoreData.value = records.length >= total.value
      }

      // 加载完成后，若有进行中任务则启动轮询
      const hasPendingTasks = musicList.value.some(
        item => item.status !== 'succeeded' || item.music.some(m => !m.url)
      )
      if (hasPendingTasks && !pagePollingTimer) {
        startPagePolling()
      }
    } else {
      ElMessage.error(msg || '获取音乐列表失败')
      useDefaultData()
    }
  } catch (error) {
    console.error('获取音乐列表失败:', error)
    ElMessage.error('获取音乐列表失败')
    useDefaultData()
  } finally {
    if (append) {
      loadingMore.value = false
    }
  }
}

// 处理音乐结果，确保始终有2个
const processMusicResult = result => {
  const defaultMusic = {
    url: '',
    cover: 'https://hengxingtob-1334750363.cos.ap-beijing.myqcloud.com/default-music.png',
    title: '歌曲1'
  }

  if (!result || result.length === 0) {
    return [defaultMusic, { ...defaultMusic, title: '歌曲2' }]
  }

  if (result.length === 1) {
    return [
      {
        url: result[0].url,
        cover: 'https://hengxingtob-1334750363.cos.ap-beijing.myqcloud.com/default-music.png',
        title: result[0].name || '歌曲1'
      },
      {
        ...defaultMusic,
        title: '歌曲2'
      }
    ]
  }

  return result.slice(0, 2).map((m, index) => ({
    url: m.url,
    cover: 'https://hengxingtob-1334750363.cos.ap-beijing.myqcloud.com/default-music.png',
    title: m.name || `歌曲${index + 1}`
  }))
}

// 添加下载音乐的函数
/*const downloadMusic = async (musicItem: any) => {
  if (!musicItem.url) {
    ElMessage.warning('音乐文件地址无效，无法下载');
    return;
  }
  
  try {
    // 创建下载链接
    const link = document.createElement('a');
    link.href = musicItem.url;
    link.download = `${musicItem.title || 'music'}.mp3`;
    link.click();
    
    ElMessage.success('开始下载...');
  } catch (error) {
    console.error('下载失败:', error);
    ElMessage.error('下载失败');
  }
}*/

// 添加下载音乐的函数
const downloadMusic = async (musicItem: any) => {
  if (!musicItem.url) {
    ElMessage.warning('音乐文件地址无效，无法下载')
    return
  }

  try {
    // 关键修复：先获取音频文件的Blob对象
    const response = await fetch(musicItem.url, {
      method: 'GET',
      mode: 'cors', // 处理跨域
      headers: {
        Accept: 'audio/mpeg, audio/wav, audio/mp3'
      }
    })

    // 检查请求是否成功
    if (!response.ok) {
      throw new Error(`请求失败: ${response.statusText}`)
    }

    const blob = await response.blob()

    // 强制设置为MP3格式
    const mp3Blob = new Blob([blob], { type: 'audio/mpeg' })

    // 创建下载链接
    const link = document.createElement('a')
    // 使用Blob创建本地URL
    const objectUrl = URL.createObjectURL(mp3Blob)
    link.href = objectUrl

    // 处理文件名，确保扩展名为.mp3
    const title = musicItem.title || 'music'
    const fileName = title.endsWith('.mp3') ? title : `${title}.mp3`
    link.download = fileName
    link.style.display = 'none'

    // 添加到DOM并触发下载
    document.body.appendChild(link)

    // 使用setTimeout确保DOM更新完成后再触发点击
    setTimeout(() => {
      link.click()

      // 清理操作
      setTimeout(() => {
        document.body.removeChild(link)
        URL.revokeObjectURL(objectUrl) // 释放资源
      }, 1000)
    }, 100)

    ElMessage.success('开始下载...')
  } catch (error) {
    console.error('下载失败:', error)
    ElMessage.error(`下载失败: ${error instanceof Error ? error.message : '未知错误'}`)
  }
}

// 格式化日期
const formatDate = dateString => {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}.${month}.${day} ${hours}:${minutes}`
}

// 使用默认数据
const useDefaultData = () => {
  musicList.value = []
}

// 页面加载时获取数据
onMounted(() => {
  startPagePolling()
  currentPage.value = 1
  fetchMusicList(currentPage.value)

  // 初始化时展开输入框
  setTimeout(() => {
    isInputCollapsed.value = false
  }, 100)

  // 添加滚轮事件监听，支持在输入框两侧滑动内容
  const dramaIdeaContainer = document.querySelector('.drama-idea-container')
  const detailScroll = document.querySelector('.detail-scroll')

  if (dramaIdeaContainer && detailScroll) {
    // 监听滚轮事件
    const handleWheel = (event: WheelEvent) => {
      // 只有当鼠标不在输入框内容区域时才传递滚动事件
      const target = event.target as HTMLElement
      const inputContent = target.closest('.main-content')
    }

    // 添加滚轮监听
    dramaIdeaContainer.addEventListener('wheel', handleWheel, { passive: false })
  }
})

// 组件卸载时清除事件监听器
onUnmounted(() => {
  const dramaIdeaContainer = document.querySelector('.drama-idea-container')
  if (dramaIdeaContainer) {
    dramaIdeaContainer.removeEventListener('wheel', () => {})
  }

  // 清理定时器
  if (scrollTimer) {
    clearTimeout(scrollTimer)
    scrollTimer = null
  }

  if (pagePollingTimer) {
    clearInterval(pagePollingTimer)
    pagePollingTimer = null
  }
})
</script>

<style lang="scss" scoped>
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
    max-width: 40%; /* 根据实际需要调整 */
    margin: 0 auto;
    pointer-events: auto; /* 内容区域响应事件 */
  }

  /* 折叠状态样式 */
  &.collapsed {
    opacity: 0.7;

    :deep(.main-input-box) {
      transform: scale(0.5);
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
      width: 80%;
      margin-left: 10%;
    }

    :deep(.idea-input) {
      font-size: 12px;
    }

    :deep(.music-idea-text) {
      font-size: 12px;
    }

    :deep(.idea-input) {
      margin-left: 12px;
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
// 新增根节点样式，确保子元素布局正常
.ai-music-root {
  width: 100%;
  min-height: 100vh;
  overflow-x: hidden;
  padding: 0 16%;
}

.plot-generate {
  .main-layout {
    position: relative;
    height: 100vh;
    z-index: 1;
    display: flex;
    flex-direction: column;
  }

  .detail-scroll {
    flex: 1 1 auto;
    overflow-y: auto;
    padding-bottom: 220px; /* 留出底部空间，避免内容被遮挡 */
    position: relative;
    z-index: 1;
  }

  .music-card-list {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 32px;
    padding: 10px;

    .music-card-item {
      width: 49%;
      border: 0px solid #e0e0e0;
      padding: 10px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      transition: all 0.3s ease;
      border-radius: 20px;
      position: relative;
      background: #1c1e22;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      }
    }
  }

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

  .music-card-header {
    display: flex;
    gap: 30px;
  }

  .music-cover-wrapper {
    display: flex;
    gap: 10px;
  }

  .music-item-group {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 130px;
    position: relative; /* 添加相对定位 */
    &:hover {
      .download-btn {
        display: block;
      }
    }
  }

  .music-cover {
    width: 130px;
    height: 130px;
    // background: url('@/assets/images/music/music-bg.jpg') center/cover no-repeat;
    // border: 2px solid;
    box-sizing: border-box;
    border-radius: 50%;
    overflow: hidden;
    position: relative;
    cursor: pointer;
    margin: 8px;
    .album-cover {
      margin-top: 20px;
      margin-left: 20px;
      width: 90px;
      height: 90px;
      // object-fit: cover;
      border-radius: 50%;
      // overflow: hidden;
      // position: relative;
    }

    .cover-image {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      transition: transform 0.3s ease;
    }

    .album-cover.playing .cover-image {
      animation: rotate 20s linear infinite;
    }

    @keyframes rotate {
      from {
        transform: rotate(0deg);
      }
      to {
        transform: rotate(360deg);
      }
    }

    .music-bg {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      // background: rgba(0, 0, 0, 0.5);
      border-radius: 50%;
      // z-index: 1;
    }

    .play-btn {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 40px;
      height: 40px;
      background: rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      z-index: 5;
    }

    .music-cover-mask {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.7);
      border-radius: 50%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      z-index: 10;

      &.failed {
        background: rgba(0, 0, 0, 0.8);
        color: #ff4d4f;
      }
    }
    .failed-icon {
      font-size: 24px;
      margin-bottom: 5px;
      color: #ff4d4f;
    }
  }

  .title-btn {
    width: 100%;
    height: auto;
    font-size: 16px;
    font-weight: 400;
    line-height: 22px;
    color: #fff;
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 12px;
    padding: 0 5px;
    box-sizing: border-box;
  }

  .music-info {
    flex: 1;
    min-width: 0;
  }

  .handle-box {
    position: absolute;
    right: 16px;
    top: 8px;
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .music-description {
    display: flex;
    gap: 4px;
    font-size: 14px;
    color: #fff;
    margin-bottom: 15px;
  }

  .desc-label {
    font-weight: 500;
  }

  .desc-content {
    color: #fff;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .delete-btn,
  .edit-btn {
    color: linear-gradient(180deg, rgba(0, 122, 223, 1) 0%, rgba(0, 236, 188, 1) 100%);
    border-radius: 8px;
    padding: 8px 16px;
    font-size: 14px;
    display: flex;
    align-items: center;
    gap: 6px;
    box-shadow: none;
    height: 40px;
    opacity: 1;
    border-radius: 6px;
    transition: all 0.3s ease;
    background: transparent;
    margin-right: -10px;
    margin-left: -10px;
  }

  .delete-btn :deep(.svg-icon),
  .edit-btn :deep(.svg-icon) {
    color: linear-gradient(180deg, rgba(0, 122, 223, 1) 0%, rgba(0, 236, 188, 1) 100%);
  }

  .delete-btn:hover,
  .edit-btn:hover {
    background: rgba(26, 238, 243, 0.2);
    transform: translateY(-1px);
  }

  .loading-spinner {
    width: 30px;
    height: 30px;
    border: 3px solid rgba(255, 255, 255, 0.3);
    border-top: 3px solid #1aeeeb;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 10px;
  }

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  .mask-text {
    color: white;
    font-size: 10px;
    text-align: center;
  }

  .loading-more {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px;
    color: #fff;

    .loading-spinner {
      width: 20px;
      height: 20px;
      margin-right: 10px;
      margin-bottom: 0;
    }
  }

  .no-more-data {
    text-align: center;
    padding: 20px;
    color: #999;
    font-size: 14px;
  }

  .music-cover.playing {
    border-color: #1aeeeb;
    box-shadow: 0 0 15px rgba(26, 238, 235, 0.7);
  }
}

// 修改下载按钮样式
.download-btn {
  position: absolute;
  top: 55%; /* 调整位置在元素下方 */
  left: 105%;

  height: auto;
  display: none;

  transform: translateX(-50%);
  z-index: 11;

  .download-single-btn {
    width: 30px;
    height: 30px;
    background: none;
    background: rgba(26, 238, 235, 0.8);
    color: #fff;
    opacity: 0.8;
    //border: 50%;
    //min-width: 30px;
    //background: rgba(26, 238, 235, 0.8);
    //padding: 0;
    //background: rgba(26, 238, 235, 0.8);
    //border: 2px solid rgba(26, 238, 235, 0.8);

    &:hover {
      background: rgba(26, 238, 235, 0.8);
      color: #fff;
    }

    .el-icon {
      font-size: 15px;
    }
  }
}
</style>
