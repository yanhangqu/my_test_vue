<template>
  <div class="grid-item" :style="itemStyle">
    <span class="tech-tag">#{{ item.id }}</span>
    <div class="item-header">
      <div class="avatar">{{ item.avatar }}</div>
      <div>
        <div class="item-title">{{ item.title }}</div>
        <div class="item-subtitle">{{ item.date }}</div>
      </div>
    </div>
    <div class="item-content">
      {{ item.content }}
    </div>
    <div class="item-footer">
      <div class="tag">#{{ item.category }}</div>
      <div>{{ item.likes }} 点赞</div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'

export default {
  name: 'GridItem',
  props: {
    item: {
      type: Object,
      required: true
    },
    itemHeight: {
      type: Number,
      required: true
    }
  },
  setup(props) {
    const itemStyle = computed(() => ({
      top: `${props.item.top}px`,
      left: props.item.left,
      height: `${props.itemHeight}px`
    }))

    return {
      itemStyle
    }
  }
}
</script>

<style scoped>
.grid-item {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 25px;
  transition: all 0.3s ease;
  border: 1px solid rgba(255, 255, 255, 0.07);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  position: absolute;
  width: calc(100% - 10px);
}

.grid-item:hover {
  transform: translateY(-5px);
  background: rgba(255, 255, 255, 0.08);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
  border-color: rgba(128, 90, 213, 0.5);
}

.item-header {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(45deg, #6a11cb, #2575fc);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.4rem;
  margin-right: 15px;
}

.item-title {
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: 5px;
  color: #e0e0ff;
}

.item-subtitle {
  font-size: 0.9rem;
  color: #a0aec0;
}

.item-content {
  flex: 1;
  line-height: 1.6;
  color: #cbd5e0;
  margin-bottom: 15px;
}

.item-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #a0aec0;
  font-size: 0.85rem;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  padding-top: 15px;
}

.tag {
  background: rgba(128, 90, 213, 0.2);
  color: #b19cd9;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 0.8rem;
}

.tech-tag {
  position: absolute;
  top: 15px;
  right: 15px;
  background: rgba(37, 117, 252, 0.2);
  color: #6a9dfc;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
}
</style>
