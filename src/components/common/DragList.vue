<template>
  <div class="drag-list">
    <div v-show="internalList.length > itemCount" @click="scroll(-1)" class="scroll-btn">
      <el-icon size="22"><ArrowLeft /></el-icon>
    </div>
    <draggable
      v-model="internalList"
      v-bind="dragOptions"
      item-key="id"
      class="drag-item-wrapper"
      ref="imageContainer"
      :disabled="disabled"
      @start="handleDragStart"
      @end="handleDragEnd"
    >
      <template #item="{ element, index }">
        <div class="item-wrapper">
          <div
            class="drag-item"
            :class="{ 'is-dragging': isDragging }"
            @mouseenter="hoverItem = element.id"
            @mouseleave="hoverItem = null"
          >
            <div
              @click="addItem(element, index)"
              class="add-btn"
              :class="{ 'add-btn-hover': hoverItem === element.id }"
            >
              <span>＋</span>
            </div>
            <slot name="item" :item="element" :index="index">
              <div class="item-content">
                {{ element.name }}
              </div>
            </slot>
            <el-icon
              @click="deleteItem(element, index)"
              class="delete-btn"
              :class="{ 'delete-btn-hover': hoverItem === element.id }"
              ><Close
            /></el-icon>
            <div
              @click="addItemAfter(element, index)"
              class="add-btn add-btn-after"
              :class="{ 'add-btn-hover': hoverItem === element.id }"
            >
              <span>＋</span>
            </div>
          </div>
          <!-- <div class="add-btn" v-if="index === internalList.length - 1" style="margin-left: 10px">
            <span>＋</span>
          </div> -->
        </div>
      </template>
    </draggable>
    <div v-show="internalList.length > itemCount" @click="scroll(1)" class="scroll-btn next">
      <el-icon size="22"><ArrowRight /></el-icon>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import draggable from 'vuedraggable'
const imageContainer = ref(null)
const scroll = direction => {
  const container = imageContainer.value.$el
  const scrollAmount = 140 * 5 // 每次滚动距离（与图片宽度一致）
  container.scrollBy({
    left: direction * scrollAmount,
    behavior: 'smooth' // 平滑滚动
  })
}
const hoverItem = ref(null)
const props = defineProps({
  modelValue: {
    type: Array,
    required: true,
    default: () => []
  },
  group: {
    type: String,
    default: 'items'
  },
  disabled: {
    type: Boolean,
    default: false
  },
  animation: {
    type: Number,
    default: 200
  },
  ghostOpacity: {
    type: Number,
    default: 0.5
  },
  itemCount: {
    type: Number,
    default: 11
  }
})

const emit = defineEmits(['update:modelValue', 'drag-start', 'drag-end', 'delete-item', 'add-item'])

const isDragging = ref(false)

const internalList = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value)
})

const dragOptions = computed(() => ({
  group: props.group,
  animation: props.animation,
  disabled: props.disabled,
  ghostClass: 'ghost',
  chosenClass: 'chosen',
  dragClass: 'drag',
  scrollSensitivity: 100,
  forceFallback: true
}))

const handleDragStart = event => {
  isDragging.value = true
  emit('drag-start', event)
}

const handleDragEnd = event => {
  isDragging.value = false
  emit('drag-end', event)
}

const deleteItem = (item, itemIdx) => {
  emit('delete-item', item, itemIdx)
}

const addItem = (item, itemIdx) => {
  emit('add-item', item, itemIdx)
  console.log(item)
}
// 向后插入
const addItemAfter = (item, itemIdx) => {
  emit('add-item', item, itemIdx + 1)
}
</script>

<style lang="scss" scoped>
.scroll-btn {
  display: flex;
  align-items: center;
  position: relative;
  flex-shrink: 0;
  width: 40px;
  cursor: pointer;
  &.next {
    justify-content: flex-end;
  }
}
.drag-list {
  position: relative;
  user-select: none;
  overflow-x: hidden;
  display: flex;
  // align-items: center;
  // width: 100%;
  background-color: none;
  border-radius: 8px;
  margin-left: -20px;
  .drag-item-wrapper {
    display: flex;
    gap: 6px;
    // margin-left: -20px;
    overflow-x: auto;
    padding-right: 20px;
    max-width: 900px;
  }
}

.item-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}
.drag-item {
  display: flex;
  flex-shrink: 0;
  gap: 4px;
  position: relative;
  .add-btn {
    cursor: pointer;
    width: 14px;
    height: 38px;
    line-height: 38px;
    border-radius: 4px;
    text-align: center;
    opacity: 0;
    background: var(--color-button-background-transparent);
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
  .add-btn-after {
    position: absolute;
    right: -20px;
  }
  .delete-btn {
    opacity: 0;
    position: absolute;
    right: 4px;
    top: 4px;
    cursor: pointer;
  }
  .delete-btn-hover {
    opacity: 1;
  }
  .add-btn-hover {
    opacity: 1;
  }
}
// 拖拽状态样式
:deep(.ghost) {
  opacity: v-bind('props.ghostOpacity');
  // background-color: #e9ecef;
}

:deep(.chosen) {
  // background-color: #e6f7ff;
}

:deep(.drag) {
  opacity: 0.8;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
</style>
