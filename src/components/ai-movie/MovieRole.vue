<template>
  <div class="movie-role">
    <span class="value">{{ curTitle }}</span>
    <div class="main-content">
      <div class="left-panel">
        <!-- 主要角色 -->
        <div class="role-section">
          <div class="section-header">
            <h3>主要角色</h3>
          </div>
          <div class="role-container">
            <!-- 已添加的角色 -->
            <RoleCard
              v-for="(char, index) in mainCharacters"
              :key="index"
              :title="char.name"
              :role-id="char.id"
              :cur-role-id="curRoleId"
              :image-id="char.imageSelected?.id"
              :images="char.images"
              @delete="roleId => onDelete(roleId, false)"
              @voice="onVoice"
              @click="onRoleClick"
              @title-change="(newTitle, roleId) => onTitleChange(newTitle, roleId, false)"
              @upload-success="handleUploadSuccess"
            />
            <!-- 添加新角色按钮 -->
            <div class="add-role-btn" @click="addRole('main')">
              <div class="plus-icon">+</div>
              <div class="btn-text">添加角色</div>
            </div>
          </div>
        </div>

        <!-- 次要角色 -->
        <div class="role-section">
          <div class="section-header">
            <h3>次要角色</h3>
          </div>
          <div class="role-container">
            <RoleCard
              v-for="(char, index) in secondaryCharacters"
              :key="index"
              :title="char.name"
              :role-id="char.id"
              :cur-role-id="curRoleId"
              :image-id="char.imageSelected?.id"
              :images="char.images"
              @delete="roleId => onDelete(roleId, false)"
              @voice="onVoice"
              @click="onRoleClick"
              @title-change="(newTitle, roleId) => onTitleChange(newTitle, roleId, false)"
              @upload-success="handleUploadSuccess"
            />

            <div class="add-role-btn" @click="addRole('secondary')">
              <div class="plus-icon">+</div>
              <div class="btn-text">添加角色</div>
            </div>
          </div>
        </div>

        <!-- 地点图 -->
        <div class="role-section">
          <div class="section-header">
            <h3>地点图</h3>
          </div>
          <div class="role-container address-container">
            <RoleCard
              v-for="(char, index) in addresses"
              :key="index"
              :title="char.name"
              :role-id="char.id"
              :cur-role-id="curRoleId"
              :image-id="char.imageSelected?.id"
              :images="char.images"
              :is-address="true"
              @delete="roleId => onDelete(roleId, true)"
              @click="onAddressClick"
              @title-change="(newTitle, roleId) => onTitleChange(newTitle, roleId, true)"
              @upload-success="handleUploadSuccess"
            />

            <div class="add-role-btn" @click="addRole('address')">
              <div class="plus-icon">+</div>
              <div class="btn-text">添加地点</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧角色生成区域 -->
      <div class="right-panel">
        <div class="right-panel-header">
          <div class="name">{{ characterName }}</div>
        </div>

        <div class="right-panel-content">
          <div class="title">{{ textType }}图描述</div>
          <div class="description-input">
            <el-input
              v-model="characterDescription"
              type="textarea"
              :rows="4"
              placeholder="请输入描述..."
              show-word-limit
              class="inner-input"
            ></el-input>
          </div>

          <div class="generate-options">
            <div class="style-selection" @click="openStyleModal">
              <div class="style-title">
                <SvgIcon name="aimovie-role" v-if="textType === '角色'" />
                <SvgIcon name="aimovie-address" v-else />
                <span>{{ selectedStyleName || textType + '风格' }}</span>
              </div>
            </div>
            <el-button
              class="btn generate-btn"
              type="primary"
              size="large"
              @click="generateCharacter"
            >
              <SvgIcon name="aimovie-star" />&nbsp;&nbsp;{{
                isAddress ? coin : coin * 2
              }}&nbsp;&nbsp;生成{{ textType }}图
            </el-button>
          </div>

          <div class="generation-history">
            <div class="history-header">
              <div class="history-title">{{ textType }}图生成记录</div>
            </div>
            <div class="history-list">
              <div
                v-for="(record, index) in generationHistory"
                :key="index"
                class="item-image"
                @click="setRoleImage(record)"
              >
                <div v-if="record.status === 1" class="loading-placeholder">
                  <div class="loading-spinner"></div>
                  <div class="loading-text">生成中...</div>
                </div>
                <div v-else-if="record.status === 3" class="loading-placeholder">
                  <div class="loading-text">{{ record.errorMsg }}</div>
                </div>
                <div v-else class="img-box">
                  <div class="img-operate">
                    <SvgIcon
                      class="enlarge-btn"
                      name="common-enlarge"
                      @click.stop="handleEnlarge(record.url)"
                      v-if="record.url"
                    />
                    <SvgIcon
                      class="download-btn"
                      name="common-download"
                      @click.stop="handleDownload(record.url)"
                      v-if="record.url"
                    />
                  </div>
                  <img :src="record.url" />
                </div>
              </div>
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
  <ThreeViewModal
    :voiceRoleId="voiceRoleId"
    :imageId="curImageId"
    :visible="showVoiceSetting"
    @update:visible="showVoiceSetting = $event"
  />
  <MediaModal
    :visible="modalVisible"
    :media-url="currentMediaUrl"
    :media-type="mediaType"
    @close="closeMediaModal"
  />
  <el-button type="primary" @click="goToNext" class="btn generate create-btn right-handle-box">
    下一步
  </el-button>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted, onUnmounted, computed } from 'vue'
import RoleCard from './RoleCard.vue'
import RoleStyle from '@/components/ai-movie/RoleStyle.vue'
import VoiceSettingModal from './VoiceSettingModal.vue'
import ThreeViewModal from './ThreeViewModal.vue'
import {
  getRolesById,
  getRoleDetail,
  generateRoleImage,
  updateRole,
  deleteRole,
  addCharacter,
  getCoin
} from '@/api/movie'
import { useRouter, useRoute } from 'vue-router'
import {
  getAddressDetail,
  generateAddressImage,
  updateAddress,
  deleteAddress,
  addAddress
} from '@/api/address'
import { ElMessage, ElMessageBox } from 'element-plus'
import { debounce } from 'lodash-es'
import MediaModal from '@/components/ai-commerce/MediaModal.vue'

const textType = computed(() => {
  return isAddress.value ? '地点' : '角色'
})
const isStyleModalOpen = ref(false)
const showVoiceSetting = ref(false)
const openStyleModal = () => {
  isStyleModalOpen.value = true
}
const handleCloseDialog = () => {
  isStyleModalOpen.value = false
}
const curStyleId = ref(null)
const selectedStyleName = ref('')
const handleStyleSelected = (id: number, name: string) => {
  curStyleId.value = id
  selectedStyleName.value = name
}
const props = defineProps({
  filmId: {
    type: String,
    default: ''
  }
})
let pollingTimer1 = ref(null)
const POLLING_INTERVAL = 3000

const shouldContinuePolling = (main, secondary, addressInfo = []) => {
  // 检查主要角色
  for (const item of main) {
    if (item.images && item.images.length > 0) {
      for (const img of item.images) {
        if (img.status === 1) return true
        if (img.threeView && img.threeView.status === 1) return true
      }
    }
  }
  // 检查次要角色
  for (const item of secondary) {
    if (item.images && item.images.length > 0) {
      for (const img of item.images) {
        if (img.status === 1) return true
        if (img.threeView && img.threeView.status === 1) return true
      }
    }
  }
  // 检查地点图
  for (const item of addressInfo) {
    if (item.images && item.images.length > 0) {
      for (const img of item.images) {
        if (img.status === 1) return true
        // 检查地点图的方位图
        if (img.addressViews && img.addressViews.length > 0) {
          for (const view of img.addressViews) {
            if (view.status === 1) return true
          }
        }
      }
    }
  }
  return false
}

const pollRolesData = async () => {
  try {
    const { info } = await getRolesById({ id: parseInt(props.filmId) })
    const { main, secondary, addressInfo } = info
    mainCharacters.value = [...main]
    secondaryCharacters.value = [...secondary]
    addresses.value = [...addressInfo]

    if (shouldContinuePolling(main, secondary, addressInfo)) {
      pollingTimer1.value = setTimeout(() => {
        pollRolesData()
      }, POLLING_INTERVAL)
    } else {
      console.log('所有图片生成完成，停止轮询')
    }
  } catch (error) {
    console.error('获取角色数据失败:', error)
    pollingTimer1.value = setTimeout(() => {
      pollRolesData()
    }, POLLING_INTERVAL)
  }
}

const mainCharacters = ref([])
const secondaryCharacters = ref([])
const addresses = ref([])
const curTitle = ref('')

const getFilmInfo = async () => {
  mainCharacters.value = []
  secondaryCharacters.value = []
  addresses.value = []
  curTitle.value = ''
  const { info } = await getRolesById({ id: parseInt(props.filmId) })
  const { main, secondary, addressInfo, title } = info
  curTitle.value = title
  mainCharacters.value = [...main]
  secondaryCharacters.value = [...secondary]
  addresses.value = [...addressInfo]

  if (shouldContinuePolling(main, secondary, addressInfo)) {
    pollingTimer1.value = setTimeout(() => {
      pollRolesData()
    }, POLLING_INTERVAL)
  }

  // 只在没有选中角色时才自动选择第一个
  if (!curRoleId.value) {
    if (mainCharacters.value.length) {
      startPolling(mainCharacters.value[0].id)
    } else if (secondaryCharacters.value.length) {
      startPolling(secondaryCharacters.value[0].id)
    } else if (addresses.value.length) {
      if (!mainCharacters.value.length && !secondaryCharacters.value.length) isAddress.value = true
      startPolling(addresses.value[0].id)
    }
  }
}

const debouncedGetFilmInfo = debounce(filmId => {
  if (filmId) {
    getFilmInfo()
  }
}, 100)

watch(
  () => props.filmId,
  (newVal, oldVal) => {
    if (newVal === oldVal) return
    if (newVal) debouncedGetFilmInfo(newVal)
  },
  { immediate: true }
)

const characterDescription = ref('')
const characterName = ref('')
const generationHistory = ref([])
const newCharacter = reactive({
  name: '',
  description: '',
  image: ''
})
const curRoleId = ref(null)

const onDelete = async (roleId, isAddress) => {
  ElMessageBox.confirm('确定要删除这个角色吗？此操作不可恢复。', '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(async () => {
      try {
        if (isAddress) {
          await deleteAddress({ id: roleId })
        } else {
          await deleteRole({ id: roleId })
        }
        ElMessage.success('删除成功')
        mainCharacters.value = mainCharacters.value.filter(role => role.id !== roleId)
        secondaryCharacters.value = secondaryCharacters.value.filter(role => role.id !== roleId)
        addresses.value = addresses.value.filter(role => role.id !== roleId)
        if (mainCharacters.value.length) onRoleClick(mainCharacters.value[0]?.id)
      } catch (error) {
        console.error(`删除失败:`, error)
      }
    })
    .catch(() => {
      console.log('用户取消删除')
    })
}

const addRole = async type => {
  if (type === 'main') {
    try {
      const params = { filmId: parseInt(props.filmId), level: 1 }
      const { info } = await addCharacter(params)
      mainCharacters.value.push(info)
    } catch (error) {
      ElMessage.error('添加角色失败')
    }
  } else if (type === 'secondary') {
    try {
      const params = { filmId: parseInt(props.filmId), level: 2 }
      const { info } = await addCharacter(params)
      secondaryCharacters.value.push(info)
    } catch (error) {
      ElMessage.error('添加角色失败')
    }
  } else if (type === 'address') {
    try {
      const params = { filmId: parseInt(props.filmId) }
      const { info } = await addAddress(params)
      addresses.value.push(info)
    } catch (error) {
      ElMessage.error('添加地点失败')
    }
  }
}

const voiceRoleId = ref('')
const curImageId = ref('')
const onVoice = (roleId, imageId) => {
  showVoiceSetting.value = true
  voiceRoleId.value = roleId
  curImageId.value = imageId
}

const onRoleClick = async roleId => {
  isAddress.value = false
  if (!roleId) return

  // 如果切换了角色，重启轮询
  const isRoleChanged = curRoleId.value !== roleId
  curRoleId.value = roleId

  curStyleId.value = ''
  selectedStyleName.value = ''
  try {
    const { info } = await getRoleDetail({ id: roleId })
    generationHistory.value = [...info.images]
    characterDescription.value = info.imageSelected?.prompt
    characterName.value = info.name
    if (areAllUrlsFilled(info.images)) {
      setRoleImage(info.imageSelected, info)
      stopPolling()
      console.log('所有URL已生成完成，停止轮询')
    } else if (isRoleChanged) {
      // 角色切换了，重启轮询
      startPolling(roleId)
    }
  } catch (error) {
    console.error('获取角色详情失败:', error)
  }
}

const onAddressClick = async roleId => {
  isAddress.value = true
  if (!roleId) return
  curStyleId.value = ''
  selectedStyleName.value = ''
  try {
    curRoleId.value = roleId
    const { info } = await getAddressDetail({ id: roleId })
    generationHistory.value = [...info.images]
    characterDescription.value = info.imageSelected?.prompt
    characterName.value = info.name
    if (areAllUrlsFilled(info.images)) {
      setRoleImage(info.imageSelected, info)
      stopPolling()
      console.log('所有URL已生成完成，停止轮询')
    }
  } catch (error) {
    console.error('获取地点详情失败:', error)
  }
}

const onTitleChange = async (value, roleId, isAddressType = false) => {
  characterName.value = value
  if (!value.trim()) {
    ElMessage.warning('名称不能为空')
    return
  }
  try {
    if (isAddressType) {
      await updateAddress({ id: roleId, name: value })
    } else {
      await updateRole({ id: roleId, name: value })
    }
    ElMessage.success('名称更新成功')
  } catch (error) {
    ElMessage.error('名称更新失败')
  }
}

const coin = ref(0)
const pollingTimer = ref(null)

onMounted(async () => {
  const { info } = await getCoin({ type: 2 })
  coin.value = info
})

onUnmounted(() => {
  if (pollingTimer.value) {
    clearInterval(pollingTimer.value)
  }
  if (pollingTimer1.value) {
    clearTimeout(pollingTimer1.value)
  }
})

const startPolling = roleId => {
  if (pollingTimer.value) {
    clearInterval(pollingTimer.value)
  }
  if (isAddress.value) {
    onAddressClick(roleId)
    pollingTimer.value = setInterval(() => {
      onAddressClick(roleId)
    }, 3000)
  } else {
    onRoleClick(roleId)
    pollingTimer.value = setInterval(() => {
      onRoleClick(roleId)
    }, 3000)
  }
}

const stopPolling = () => {
  if (pollingTimer.value) {
    clearInterval(pollingTimer.value)
    pollingTimer.value = null
  }
}

const areAllUrlsFilled = data => {
  if (Array.isArray(data)) {
    return data.every(item => {
      if (!item.status || item.status === 1) return false
      if (item.threeView) {
        if (!item.threeView.status || item.threeView.status === 1) return false
      }
      return true
    })
  }
  return false
}

const isAddress = ref(false)

const generateCharacter = async () => {
  if (!characterDescription.value.trim()) {
    ElMessage.error('请输入角色描述')
    return
  }
  const params = {
    id: curRoleId.value,
    prompt: characterDescription.value.trim(),
    styleId: curStyleId.value
  }
  if (isAddress.value) {
    await generateAddressImage(params)
    onAddressClick(curRoleId.value)
  } else {
    await generateRoleImage(params)
    onRoleClick(curRoleId.value)
  }
  startPolling(curRoleId.value)

  // 如果list轮询已停止，重新启动
  if (!pollingTimer1.value) {
    pollRolesData()
  }
}

const setRoleImage = async (record, info) => {
  curStyleId.value = record?.style?.styleId ?? info?.style?.styleId
  selectedStyleName.value = record?.style?.styleName ?? info?.style?.styleName
  const params = { id: curRoleId.value, imageId: record.id }
  if (isAddress.value) {
    await updateAddress(params)
    characterDescription.value = record.prompt
    const addressIndex = addresses.value.findIndex(role => role.id === curRoleId.value)
    if (addressIndex !== -1) {
      // 修改1：加空值保护
      if (!addresses.value[addressIndex].imageSelected) {
        addresses.value[addressIndex].imageSelected = {}
      }
      addresses.value[addressIndex].imageSelected.url = record.url
      addresses.value[addressIndex].imageSelected.id = record.id // 修改2：补上 id
    }
  } else {
    await updateRole(params)
    characterDescription.value = record.prompt
    const mainRoleIndex = mainCharacters.value.findIndex(role => role.id === curRoleId.value)
    if (mainRoleIndex !== -1) {
      // 修改3：加空值保护
      if (!mainCharacters.value[mainRoleIndex].imageSelected) {
        mainCharacters.value[mainRoleIndex].imageSelected = {}
      }
      mainCharacters.value[mainRoleIndex].imageSelected.url = record.url
      mainCharacters.value[mainRoleIndex].imageSelected.id = record.id
    } else {
      const secondaryRoleIndex = secondaryCharacters.value.findIndex(
        role => role.id === curRoleId.value
      )
      if (secondaryRoleIndex !== -1) {
        // 修改4：加空值保护
        if (!secondaryCharacters.value[secondaryRoleIndex].imageSelected) {
          secondaryCharacters.value[secondaryRoleIndex].imageSelected = {}
        }
        secondaryCharacters.value[secondaryRoleIndex].imageSelected.url = record.url
        secondaryCharacters.value[secondaryRoleIndex].imageSelected.id = record.id
      }
    }
  }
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

// MovieRole.vue
const handleUploadSuccess = async roleId => {
  // 只刷新列表数据，不重复调用详情接口
  await pollRolesData()

  // 只有当前选中的是这个角色时，才刷新右侧详情
  if (curRoleId.value === roleId) {
    if (isAddress.value) {
      await onAddressClick(roleId)
    } else {
      await onRoleClick(roleId)
    }
  }
}

const router = useRouter()
const route = useRoute()
const goToNext = () => {
  let name = 'AIMovieShot'
  if (route.name === 'AIAnimeRole') {
    name = 'AIAnimeShot'
  }
  router.push({
    name,
    query: {
      id: route.query.id,
      existed: route.query.existed,
      generated: route.query.generated,
      from: route.query.from
    }
  })
}
</script>

<style scoped lang="scss">
:deep(.el-textarea__inner) {
  background: none;
}
:deep(.el-textarea .el-input__count) {
  background: none;
}
.movie-role {
  position: relative;
  color: var(--color-text-title);
  .value {
    position: absolute;
    left: 20px;
    top: -45px;
    font-size: 18px;
    color: var(--color-text-primary);
  }
}

.main-content {
  display: flex;
}

.left-panel {
  width: 500px;
  flex: 1;
  padding: 0 20px;
  border-radius: 12px;
  height: calc(100vh - 48px);
  overflow: auto;
}

.right-panel {
  width: 500px;
  padding: 10px;
  background: #1c1c1c;
  display: flex;
  flex-direction: column;

  .right-panel-header {
    padding-bottom: 4px;
    background: rgba(28, 28, 28, 0.8);
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);

    .name {
      font-size: 20px;
      font-weight: bold;
      color: var(--color-text-primary);
      margin: 0;
    }
  }
  .right-panel-content {
    padding-top: 6px;
  }
}

.role-section {
  margin-bottom: 16px;
  padding: 16px;
  background: rgba(28, 28, 28, 0.6);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);

  .section-header {
    margin-bottom: 16px;

    h3 {
      font-size: 16px;
      font-weight: 500;
      color: var(--color-text-primary);
      margin: 0;
    }
  }
}

.role-container {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;

  &.address-container {
    flex-direction: column;
    flex-wrap: nowrap;
  }
}

.add-role-btn {
  height: 204px;
  width: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  border: 1px dashed #cccccc;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #1c1c1c;
}

.add-role-btn:hover {
  background: rgba(27, 28, 33, 0.6);
}

.plus-icon {
  font-size: 40px;
  margin-bottom: 8px;
}

.btn-text {
  font-size: 14px;
}

.title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 15px;
}

.description-input {
  margin-bottom: 20px;
  .inner-input {
    border-radius: 12px;
    border: 1px solid #cccccc;
    background: rgba(96, 111, 117, 0.1);
  }
}

.generate-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.style-selection {
  width: 140px;
  height: 60px;
  text-align: center;
  background: rgba(96, 111, 117, 0.1);
  color: #87929c;
  cursor: pointer;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  &:hover {
    transform: scale(1.05);
  }
}

.style-title {
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  > svg {
    width: 18px;
    height: 18px;
  }
}

.generate-btn {
  background: var(--color-button-background-linear-green1);
  min-height: 60px;
  width: 280px;
}

.generation-history {
  margin-top: 20px;

  .history-header {
    .history-title {
      margin-bottom: 15px;
      font-size: 18px;
      font-weight: bold;
      color: var(--color-text-primary);
    }
  }
}

.history-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  max-height: 500px;
  overflow: auto;
}

.loading-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.3);
}

.img-box {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  align-items: center;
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

.loading-spinner {
  width: 30px;
  height: 30px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top: 3px solid #409eff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

.loading-text {
  color: #fff;
  font-size: 14px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.item-image {
  width: 220px;
  height: 220px;
  overflow: hidden;
  cursor: pointer;
  &:hover {
    opacity: 0.8;
  }
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.create-btn {
  min-height: 40px;
  border-radius: 50px;
  background: var(--color-button-background-linear-green1);
}
.right-handle-box {
  display: flex;
  gap: 12px;
  position: fixed;
  right: 12px;
  top: 12px;
}
</style>
