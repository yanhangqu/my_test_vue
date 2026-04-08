<template>
  <div class="plot-generate page-container">
    <div class="main-layout">
      <div class="detail-scroll" ref="scrollContainer" @scroll="handleScroll">
        <div class="detail">
          <!-- 音乐创作区域 -->
          <div class="music-card-list">
            <div 
              class="music-card-item" 
              v-for="(item, idx) in musicList" 
              :key="idx"
            >
              <div class="music-card-header">
                <!-- 修复循环问题：正确遍历 cover 数组 -->
                <div class="music-cover-wrapper">
                  <div 
                    class="music-cover" 
                    v-for="(c, k) in item.music" 
                    :key="k"
                  >
                    <img :src="c.cover" alt="音乐封面" />
                  <!-- 遮罩层：音乐未生成完成时显示 -->
                  <div 
                    class="music-cover-mask" 
                    v-if="!c.url && item.status !== 'succeeded'"
                  >
                    <div class="loading-spinner"></div>
                    <div class="mask-text">生成中</div>
                  </div>
                  <!-- 修改播放按钮逻辑 -->
                  <div class="play-btn" @click="togglePlay(c.url, c)" v-else>
                    <SvgIcon 
                      :name="isPlaying && currentMusic === c ? 'aimusic-pause' : 'aimusic-play'" 
                      size="24" 
                    />
                  </div>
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
                                
                  <div class="music-actions">
                    <el-button class="edit-btn" @click="editMusic(item)">
                      <SvgIcon name="aivideo-refresh" size="16" />&nbsp;重新编辑
                    </el-button>
                  </div>
                  
                </div>
                <el-button class="delete-btn" @click="deleteMusic(idx)">
                      <SvgIcon name="aivideo-delete" size="16" />
                  </el-button>
              </div>

            </div>
          </div>
          
          <!-- 加载更多提示 -->
          <div class="loading-more" v-if="loadingMore">
            <div class="loading-spinner"></div>
            <span>加载中...</span>
          </div>
          
          <!-- 没有更多数据提示 -->
          <div class="no-more-data" v-if="noMoreData">
            没有更多数据了
          </div>
        </div>
      </div>
      
      <!-- 音频播放器（隐藏） -->
      <audio ref="audioPlayer" @ended="onAudioEnded"></audio>
      
      <!-- 音乐创作区域 -->
      <div class="drama-idea-container">
        <MusicIdea 
          @music-created="handleMusicCreated" 
          :initial-data="editData"
          ref="musicIdeaRef"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, watch, onMounted, nextTick } from 'vue'
import MusicIdea from '@/components/ai-music/MusicIdea.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import SvgIcon from '@/components/SvgIcon.vue'
import { getRolesList, deleteById  } from '@/api/music'

// 音乐列表数据
const musicList = ref([])

// 音频播放器引用
const audioPlayer = ref<HTMLAudioElement | null>(null)

// 音乐创作组件引用
const musicIdeaRef = ref<InstanceType<typeof MusicIdea> | null>(null)

// 添加播放状态管理
const isPlaying = ref(false)
const currentMusic = ref(null)

// 分页相关状态
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const loadingMore = ref(false)
const noMoreData = ref(false)
const scrollContainer = ref<HTMLElement | null>(null)

// 处理新创建的音乐
const handleMusicCreated = (newMusicItem) => {
  // 将新音乐添加到列表开头
  musicList.value.unshift(newMusicItem)
  //ElMessage.success('音乐创建成功')
}

// 编辑数据 - 修复字段名称
const editData = ref({
  prompt: '',
  description: '',
  type: ''
})

// 编辑音乐
const editMusic = (item) => {
  // 设置编辑数据
  editData.value = {
    prompt: item.lyricDesc || '',
    description: item.songDesc || '',
    type: item.type || ''
  }
  
  // 触发音乐创作组件的编辑方法（如果组件暴露了该方法）
  if (musicIdeaRef.value && typeof musicIdeaRef.value.setEditData === 'function') {
    musicIdeaRef.value.setEditData(editData.value)
  }
  
  //ElMessage.success('已加载编辑数据')
}

const deleteMusic = async (idx) => {
  const item = musicList.value[idx];
  
  try {
    // 弹出确认对话框
    await ElMessageBox.confirm(
      '确定要删除这个音乐作品吗？',
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    
    // 调用删除接口
    const { info, msg, code } = await deleteById({ id: item.id })
    console.log(info, msg, code)
    if (code == 0 && info == true) {
      // 删除成功，从列表中移除
      musicList.value.splice(idx, 1)
      ElMessage.success('删除成功')
    } else {
      // 删除失败
      ElMessage.error('删除失败')
    }
  } catch (error) {
    // 用户取消删除或请求出错
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 修改播放音乐逻辑为切换播放/暂停
const togglePlay = (url: string, musicItem: any) => {
  if (!url) {
    ElMessage.warning('音乐地址无效')
    return
  }
  
  try {
    if (audioPlayer.value) {
      // 如果点击的是当前正在播放的音乐，则切换播放/暂停状态
      if (currentMusic.value === musicItem && isPlaying.value) {
        audioPlayer.value.pause()
        isPlaying.value = false
        //ElMessage.info('音乐已暂停')
      } else {
        // 如果点击的是其他音乐或当前音乐已暂停，则播放新音乐
        audioPlayer.value.src = url
        audioPlayer.value.play()
          .then(() => {
            currentMusic.value = musicItem
            isPlaying.value = true
            //ElMessage.success('开始播放音乐')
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
  //ElMessage.info('音乐播放结束')
}

// 获取音乐列表数据
const fetchMusicList = async (page = 1, append = false) => {
  if (loadingMore.value && append) return; // 防止重复请求
  
  try {
    if (append) {
      loadingMore.value = true;
    }
    
    const { info, msg, code } = await getRolesList({
      current: page,
      size: pageSize.value
    })
    
    if (code === '0') {
      const records = info.records || []
      total.value = info.total || 0
      
      if (append) {
        // 追加数据到列表
        const newItems = records.map(item => ({
          id: item.id,
          status: item.status,
          date: item.createTime ? formatDate(item.createTime) : '未知时间',
          type: item.musicType === 0 ? '歌曲' : '纯音乐',
          lyricDesc: item.prompt || '暂无歌词描述',
          songDesc: item.description || '暂无歌曲描述',
          music: processMusicResult(item.result || [])
        }))
        musicList.value = [...musicList.value, ...newItems]
        
        // 判断是否还有更多数据
        noMoreData.value = musicList.value.length >= total.value
      } else {
        // 刷新整个列表
        musicList.value = records.map(item => ({
          id: item.id,
          status: item.status,
          date: item.createTime ? formatDate(item.createTime) : '未知时间',
          type: item.musicType === 0 ? '歌曲' : '纯音乐',
          lyricDesc: item.prompt || '暂无歌词描述',
          songDesc: item.description || '暂无歌曲描述',
          music: processMusicResult(item.result || [])
        }))
        
        noMoreData.value = records.length >= total.value
      }
      
      console.log('获取音乐列表成功:', musicList.value);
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
      loadingMore.value = false;
    }
  }
}

// 处理滚动事件
const handleScroll = () => {
  if (!scrollContainer.value) return;
  
  const { scrollTop, scrollHeight, clientHeight } = scrollContainer.value;
  const threshold = 100; // 距离底部100px时触发加载
  
  // 判断是否滚动到底部
  if (scrollTop + clientHeight >= scrollHeight - threshold) {
    loadMore();
  }
}

// 加载更多数据
const loadMore = () => {
  // 如果正在加载或没有更多数据，则不执行
  if (loadingMore.value || noMoreData.value) return;
  
  currentPage.value++;
  fetchMusicList(currentPage.value, true);
}

// 处理音乐结果，确保始终有2个
const processMusicResult = (result) => {
  // 创建默认音乐项
  const defaultMusic = {
    url: '',
    cover: 'https://picsum.photos/200/300',
    title: '歌曲',
  }
  
  // 如果没有结果，返回两个默认项
  if (!result || result.length === 0) {
    return [defaultMusic, { ...defaultMusic, title: '歌曲2' }]
  }
  
  // 如果只有一个结果，添加一个默认项
  if (result.length === 1) {
    return [
      {
        url: result[0].url,
        cover: 'https://picsum.photos/200/300',
        title: result[0].name || '歌曲1',
      },
      {
        ...defaultMusic,
        title: '歌曲2'
      }
    ]
  }
  
  // 如果有两个或更多结果，取前两个
  return result.slice(0, 2).map((m, index) => ({
    url: m.url,
    cover: 'https://picsum.photos/200/300',
    title: m.name || `歌曲${index + 1}`,
  }))
}

// 格式化日期
const formatDate = (dateString) => {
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
  musicList.value = [
    {
      id: '1',
      status: "succeeded",
      date: '2025.08.10 18:20',
      type: '歌曲',
      lyricDesc: 'XXXXXXXXXXXX',
      songDesc: '温柔曲风',
      music: [{
        title: '歌曲1',
        url: '',
        cover: 'https://picsum.photos/200/300'
      }, {
        title: '歌曲2',
        url: '',
        cover: 'https://picsum.photos/200/300'
      }]
    }
  ]
}

// 页面加载时获取数据
onMounted(() => {
  currentPage.value = 1;
  fetchMusicList(currentPage.value);
})
</script>

<style lang="scss" scoped>
/* 添加按钮样式,被覆盖掉了。 */

/* 在样式部分添加正在播放的音乐封面样式 */
.music-cover.playing {
  border-color: #1aeeeb;
  box-shadow: 0 0 15px rgba(26, 238, 235, 0.7);
}

.title-btn{
  position: absolute;
  top: 100%; /* 定位在封面底部 */
  left: 50%;
  transform: translateX(-50%); /* 水平居中 */
  width: 100%;
  height: 29px;
  opacity: 1;
  font-size: 16px;
  font-weight: 400;
  letter-spacing: 0px;
  line-height: 28.96px;
  color: rgba(26, 238, 243, 1);
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 5px; /* 添加一些间距 */
}

/* 音乐封面遮罩层样式 */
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
}

/* 加载动画 */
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
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.mask-text {
  color: white;
  font-size: 14px;
  text-align: center;
}

/* 加载更多提示样式 */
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

/* 没有更多数据提示样式 */
.no-more-data {
  text-align: center;
  padding: 20px;
  color: #999;
  font-size: 14px;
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
    padding-bottom: 220px;
  }
  
  .drama-idea-container {
    bottom: 0;
    z-index: 999;
  }
  
  .music-card-list {
    display: flex;
    flex-wrap: wrap;
    gap: 30px;
    margin-bottom: 32px;
    padding: 40px;
    
    .music-card-item {
      width: 49%;
      border: 0px solid #e0e0e0;
      padding: 20px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      transition: all 0.3s ease;
      opacity: 0.8;
      border-radius: 20px;
      background: rgba(35, 40, 51, 0.7);
      position: relative; /* 为删除按钮提供定位上下文 */
      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      }
    }
  }
  
  .music-card-header {
    display: flex;
    gap: 20px;
  }
  
  .music-cover-wrapper {
    display: flex;
    gap: 16px;
    min-width: 200px;
  }
  
  .music-cover {
    width: 148px;
    height: 148px;
    opacity: 1;
    background: url('@/assets/images/music/music-bg.jpg') center/cover no-repeat;
    border: 2px solid;
    box-sizing: border-box;
    border-radius: 50%;
    overflow: hidden;
    position: relative;
    top: auto;
    cursor: pointer;
    
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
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
      opacity: 1;
      transition: opacity 0.3s ease;
      cursor: pointer;
      z-index: 5;
    }
  }
  
  .music-info {
    flex: 1;
    min-width: 0;
  }
  
  .music-meta {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 14px;
    color: #1aeeeb;
    margin-bottom: 8px;
  }
  
  .music-description {
    display: flex;
    gap: 4px;
    font-size: 14px;
    color: #fff;
    margin-bottom: 15px;
  }

  .desc-label {
    color: #1aeeeb;
    font-weight: 500;
  }
  
  .desc-content {
    color: #fff;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  
  .music-actions {
    display: flex;
    gap: 12px;
    margin-top: 20px;
  }
  
  .edit-btn {
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
    border-radius: 8px;
    border: 1px solid rgba(26, 238, 243, 1);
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
  }
  
  .edit-btn:hover {
    background: rgba(26, 238, 243, 0.2);
    transform: translateY(-1px);
  }
  
  .delete-btn {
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
    background: transparent; /* 移除背景色 */
  }
  
  /* 设置图标颜色 */
  .delete-btn :deep(.svg-icon) {
    color: linear-gradient(180deg, rgba(0, 122, 223, 1) 0%, rgba(0, 236, 188, 1) 100%);
  }
  
  .delete-btn:hover {
    background: rgba(26, 238, 243, 0.2);
    transform: translateY(-1px);
  }
}
</style>