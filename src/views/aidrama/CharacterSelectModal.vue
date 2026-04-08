<!-- CharacterSelectModal.vue -->
<template>
  <div class="modal-overlay" v-if="visible" @click.self="close">
    <div class="modal-content">
      <div class="modal-header">
        <h3>选择要生成的角色人物形象图</h3>
        <button class="close-button" @click="close">×</button>
      </div>

      <div class="modal-body">
        <!-- Loading状态 -->
        <div class="loading" v-if="loading">
          <div class="spinner"></div>
          <p>加载中...</p>
        </div>

        <!-- 内容区域 -->
        <template v-else>
          <!-- 全选按钮 -->
          <div class="select-all">
            <input
              type="checkbox"
              id="select-all"
              :checked="isAllSelected"
              @change="toggleSelectAll"
            />
            <label for="select-all">全选</label>
          </div>

          <div class="character-category">
            <div class="category-title">
              <input
                type="checkbox"
                id="select-main-all"
                :checked="isAllMainSelected"
                @change="toggleMainSelectAll"
              />
              <span>主要角色</span>
            </div>
            <div class="character-buttons">
              <button
                v-for="character in mainCharacters"
                :key="character.id"
                class="character-btn"
                :class="{ selected: selectedMainCharacters.includes(character.id) }"
                @click="toggleCharacter(character.id, 'main')"
              >
                {{ character.characterName }}
              </button>
            </div>
          </div>

          <div class="character-category">
            <div class="category-title">
              <input
                type="checkbox"
                id="select-secondary-all"
                :checked="isAllSecondarySelected"
                @change="toggleSecondarySelectAll"
              />
              <span>次要角色</span>
            </div>

            <div class="character-buttons">
              <button
                v-for="character in secondaryCharacters"
                :key="character.id"
                class="character-btn"
                :class="{ selected: selectedSecondaryCharacters.includes(character.id) }"
                @click="toggleCharacter(character.id, 'secondary')"
              >
                {{ character.characterName }}
              </button>
            </div>
          </div>

          <div class="character-category">
            <div class="category-title">
              <input
                type="checkbox"
                id="select-secondary-all"
                :checked="isAllAddressSelected"
                @change="toggleAddressSelectAll"
              />
              <span>所有场景</span>
            </div>

            <div class="character-buttons">
              <button
                v-for="character in addresses"
                :key="character.id"
                class="character-btn"
                :class="{ selected: selectedAddresses.includes(character.id) }"
                @click="toggleCharacter(character.id, 'address')"
              >
                {{ character.name }}
              </button>
            </div>
          </div>
        </template>
      </div>

      <div class="modal-footer">
        <div>
          <div class="style-selection" @click="isStyleModalOpen = true">
            <div class="style-title">
              <span>{{ selectedStyleName || '风格' }}</span>
            </div>
          </div>

          <div class="character-count">
            所选数量共计：{{
              selectedMainCharacters.length +
              selectedSecondaryCharacters.length +
              selectedAddresses.length
            }}
            个
          </div>
          <div
            class="coin"
            v-if="
              selectedMainCharacters.length +
              selectedSecondaryCharacters.length +
              selectedAddresses.length
            "
          >
            {{
              (selectedMainCharacters.length +
                selectedSecondaryCharacters.length +
                selectedAddresses.length) *
              coinCount
            }}星币
          </div>
        </div>
        <el-button
          class="btn create-btn"
          @click="generateCharacters"
          :disabled="btnDisabled || loading"
        >
          生成
        </el-button>
      </div>
    </div>
    <RoleStyle
      @style-selected="handleStyleSelected"
      @closeDialog="handleCloseDialog"
      :styleId="curStyleId"
      :isStyleModalOpen="isStyleModalOpen"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { getRolesById, generateRoleImage } from '@/api/plot'
import { useRouter } from 'vue-router'
import RoleStyle from '@/components/ai-movie/RoleStyle.vue'
// Props
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  scriptId: {
    type: String,
    default: ''
  }
})

// Emits
const emit = defineEmits(['update:visible', 'generate'])

// Data
const selectedMainCharacters = ref([])
const selectedSecondaryCharacters = ref([])
const selectedAddresses = ref([])
const mainCharacters = ref([])
const secondaryCharacters = ref([])
const addresses = ref([])
const coinCount = ref(0)
const loading = ref(false)
const btnDisabled = ref(false)
watch(
  () => props.visible,
  async visible => {
    if (visible) {
      // 重置选择状态
      selectedMainCharacters.value = []
      selectedSecondaryCharacters.value = []
      selectedAddresses.value = []

      // 加载数据
      await loadData()
    }
  }
)

// Computed
const isAllSelected = computed(() => {
  return (
    selectedMainCharacters.value.length === mainCharacters.value.length &&
    selectedSecondaryCharacters.value.length === secondaryCharacters.value.length
  )
})

const isAllMainSelected = computed(() => {
  return selectedMainCharacters.value.length === mainCharacters.value.length
})

const isAllSecondarySelected = computed(() => {
  return selectedSecondaryCharacters.value.length === secondaryCharacters.value.length
})

const isAllAddressSelected = computed(() => {
  return selectedAddresses.value.length === addresses.value.length
})
const isStyleModalOpen = ref(false)
const openStyleModal = () => {
  isStyleModalOpen.value = true
}
const handleCloseDialog = () => {
  isStyleModalOpen.value = false
}
const curStyleId = ref(26)
const selectedStyleName = ref('吉卜力')
const selectedStyleType = ref('cartoon_style')
const handleStyleSelected = (id: number, name: string, type: string) => {
  curStyleId.value = id
  selectedStyleName.value = name
  selectedStyleType.value = type
}
// Methods
const close = () => {
  emit('update:visible', false)
}

const toggleCharacter = (id, type) => {
  if (type === 'main') {
    const index = selectedMainCharacters.value.indexOf(id)
    if (index === -1) {
      selectedMainCharacters.value.push(id)
    } else {
      selectedMainCharacters.value.splice(index, 1)
    }
  } else if (type === 'secondary') {
    const index = selectedSecondaryCharacters.value.indexOf(id)
    if (index === -1) {
      selectedSecondaryCharacters.value.push(id)
    } else {
      selectedSecondaryCharacters.value.splice(index, 1)
    }
  } else if (type === 'address') {
    const index = selectedAddresses.value.indexOf(id)
    if (index === -1) {
      selectedAddresses.value.push(id)
    } else {
      selectedAddresses.value.splice(index, 1)
    }
  }
}

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    // 取消全选
    selectedMainCharacters.value = []
    selectedSecondaryCharacters.value = []
    selectedAddresses.value = []
  } else {
    // 全选
    selectedMainCharacters.value = [...mainCharacters.value.map(c => c.id)]
    selectedSecondaryCharacters.value = [...secondaryCharacters.value.map(c => c.id)]
    selectedAddresses.value = [...addresses.value.map(c => c.id)]
  }
}

const toggleMainSelectAll = () => {
  if (isAllMainSelected.value) {
    // 取消选择所有主要角色
    selectedMainCharacters.value = []
  } else {
    // 选择所有主要角色
    selectedMainCharacters.value = [...mainCharacters.value.map(c => c.id)]
  }
}

const toggleSecondarySelectAll = () => {
  if (isAllSecondarySelected.value) {
    // 取消选择所有次要角色
    selectedSecondaryCharacters.value = []
  } else {
    // 选择所有次要角色
    selectedSecondaryCharacters.value = [...secondaryCharacters.value.map(c => c.id)]
  }
}

const toggleAddressSelectAll = () => {
  if (isAllAddressSelected.value) {
    // 取消选择所有次要角色
    selectedAddresses.value = []
  } else {
    // 选择所有次要角色
    selectedAddresses.value = [...addresses.value.map(c => c.id)]
  }
}

const router = useRouter()
const generateCharacters = async () => {
  try {
    const ids = [...selectedMainCharacters.value, ...selectedSecondaryCharacters.value].join(',')
    const addressIds = selectedAddresses.value.join(',')
    btnDisabled.value = true
    const { info, msg, code } = await generateRoleImage({
      scriptId: props.scriptId,
      ids: ids,
      addressIds: addressIds,
      styleId: curStyleId.value
    })
    close()
    if (code === '0') {
      if (selectedStyleType.value !== 'cartoon_style') {
        if (
          selectedMainCharacters.value.length === 0 &&
          selectedSecondaryCharacters.value.length === 0 &&
          selectedAddresses.value.length === 0
        ) {
          // 跳转到分镜页面
          router.push({
            name: 'AIMovieShot',
            query: { id: info, existed: 1, from: 'script', generated: 1 }
          })
        } else {
          router.push({
            name: 'AIMovieRole',
            query: { id: info, existed: 1, from: 'script', generated: 1 }
          })
        }
      } else {
        router.push({
          name: 'AIAnimeRole',
          query: { id: info, existed: 1, from: 'script', generated: 1 }
        })
      }
    } else if (code === 'A0300') {
      ElMessage.error(msg)
    }
    btnDisabled.value = false
  } catch (e) {
    console.error(e)
  }

  //   emit('generate', {
  //     main: selectedMainCharacters.value,
  //     secondary: selectedSecondaryCharacters.value
  //   })
}

// 加载数据方法
const loadData = async () => {
  if (!props.scriptId) return
  loading.value = true
  try {
    const { info } = await getRolesById({ scriptId: props.scriptId })
    mainCharacters.value = [...info.mainCharacters]
    secondaryCharacters.value = [...info.supportingCharacters]
    addresses.value = [...info.addresses]
    coinCount.value = info.coin
  } catch (error) {
    console.error('加载角色数据失败:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: #08121d;
  border-radius: 12px;
  width: 500px;
  max-width: 90%;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
  overflow: hidden;
}

.modal-header {
  padding: 20px;
  border-bottom: 1px solid #333;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.close-button {
  background: none;
  border: none;
  color: #ffffff;
  font-size: 24px;
  cursor: pointer;
  padding: 5px;
  border-radius: 50%;
  transition: all 0.2s ease;

  &:hover {
    background: #333;
  }
}

.modal-body {
  padding: 20px;
  max-height: 500px;
  overflow-y: auto;
  min-height: 200px;
}

.style-selection {
  width: 100px;
  height: 36px;
  text-align: center;
  background: var(--color-button-background-transparent);
  color: white;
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
}

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 0;

  .spinner {
    width: 40px;
    height: 40px;
    border: 4px solid rgba(255, 255, 255, 0.3);
    border-top: 4px solid #00bfff;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 15px;
  }

  p {
    color: var(--color-text-title);
    font-size: 16px;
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

.select-all {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #333;

  input[type='checkbox'] {
    width: 16px;
    height: 16px;
    accent-color: #00bfff;
    margin-right: 8px;
  }

  label {
    color: var(--color-text-title);
    font-size: 14px;
    cursor: pointer;
  }
}

.character-category {
  margin-bottom: 20px;
}

.category-title {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  gap: 8px;

  span {
    color: var(--color-text-title);
    font-size: 14px;
    font-weight: bold;
    flex: 1;
  }

  input[type='checkbox'] {
    width: 14px;
    height: 14px;
    accent-color: #00bfff;
    margin-left: 8px;
  }

  label {
    color: var(--color-text-title);
    font-size: 12px;
    cursor: pointer;
    margin-left: 4px;
  }
}

.character-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.character-btn {
  padding: 8px 16px;
  border: none;
  background: var(--color-button-background-transparent);
  color: #ffffff;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 80px;
  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
  &.selected {
    background: #00bfff;
    border-color: #00bfff;
    color: #ffffff;
  }
}

.modal-footer {
  padding: 20px;
  border-top: 1px solid #333;
  display: flex;
  flex-direction: column;
  gap: 15px;
  > div {
    &:first-child {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
}

.character-count {
  color: #ffffff;
  font-size: 14px;
  text-align: center;
}

.coin {
  color: #ffd700;
  font-size: 14px;
  text-align: center;
  font-weight: bold;
}

.create-btn {
  min-height: 40px;
  border-radius: 50px;
  background: var(--color-button-background-linear-green1);
}
</style>
