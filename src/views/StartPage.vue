<template>
  <div class="start-page">
    <div class="logo"></div>
    <div class="title-box">
      <p class="title typewriter-line">恒星AI</p>
      <p class="title typewriter-line">影视专业级成片制作</p>
    </div>
    <div class="card-box">
      <div
        :class="{
          'card-item': true,
          [`card-item${cardIndex + 1}`]: true
        }"
        :style="{ '--index': cardIndex }"
        v-for="(cardItem, cardIndex) in cardItems"
        :key="cardIndex"
        @click="goToItem(cardItem.path)"
      >
        <p class="item-name">{{ cardItem.name }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
const cardItems = ref([
  {
    name: 'AI生成剧本',
    path: '/video-generate/plot'
  },
  {
    name: 'AI生成角色形象',
    path: '/video-generate/role'
  },
  {
    name: 'AI生成动漫',
    path: '/video-generate/anime'
  },
  {
    name: 'AI生成短剧影视剧',
    path: '/video-generate/mv'
  },
  {
    name: 'AI后期处理',
    path: '/aipost'
  },
  {
    name: 'AI对话',
    path: '/aidialog'
  }
])
const router = useRouter()
const goToItem = (path: string) => {
  router.push(path)
}
</script>

<style lang="scss" scoped>
@keyframes typing-1 {
  to {
    width: 300px;
    border-color: var(--color-text-transparent);
  }
}
@keyframes typing-2 {
  from {
    width: 0;
  }
  to {
    border-color: var(--color-text-transparent);
    width: 900px;
  }
}
@keyframes blink-caret {
  from,
  to {
    border-color: var(--color-text-transparent);
  }
  50% {
    border-color: orange;
  }
}
@keyframes slideUp {
  to {
    transform: translateY(0);
    opacity: 1;
  }
}
.start-page {
  position: relative;
  min-height: 100vh;
  padding: 0 220px;
  // background: url('@/assets/images/start/start-bg.png') center/cover no-repeat;
  font-family: '壹心铠甲黑';
  user-select: none;
  .logo {
    position: absolute;
    right: 70px;
    top: 30px;
    width: 280px;
    height: 132px;
    background: url('@/assets/images/common/logo.png') center/cover no-repeat;
  }
  .title-box {
    padding-top: 100px;
    .title {
      background: var(--color-button-background-linear-blue);
      -webkit-background-clip: text;
      background-clip: text;
      font-family: '壹心铠甲黑';
      font-size: 100px;
      color: var(--color-text-transparent);
      line-height: 1.2;
    }
    /** 打印机效果 */
    .typewriter-line {
      width: 0;
      margin-bottom: 10px;
      overflow: hidden;
      white-space: nowrap;
      border-right: 3px solid;
      font-family: '壹心铠甲黑';
      &:first-child {
        animation:
          typing-1 2s steps(20, end) forwards,
          blink-caret 0.75s step-end 3 forwards;
      }
      &:last-child {
        animation:
          typing-2 2s steps(20, end) 2s forwards,
          blink-caret 0.75s step-end 2s 4 forwards;
      }
    }
  }
  .card-box {
    display: flex;
    flex-wrap: wrap;
    padding-top: 60px;
    .card-item {
      transform: translateY(100px);
      opacity: 0;
      width: 500px;
      height: 220px;
      background: url('@/assets/images/start/item-bg1.png') center/cover no-repeat;
      margin: 0 -20px 20px 0;
      font-size: 36px;
      font-weight: bold;
      text-align: center;
      cursor: pointer;
      animation: slideUp 5s ease forwards;
      animation-delay: calc(0.3s * var(--index));
      &:hover {
        color: var(--color-text-primary);
      }
      &.card-item1 {
        background: url('@/assets/images/start/item-bg1.png') center/cover no-repeat;
      }
      &.card-item2 {
        background: url('@/assets/images/start/item-bg2.png') center/cover no-repeat;
      }
      &.card-item3 {
        background: url('@/assets/images/start/item-bg3.png') center/cover no-repeat;
      }
      &:nth-child(4) {
        margin-left: -45px;
      }
      .item-name {
        margin: 70px 0 0 -30px;
        font-weight: bold;
      }
    }
  }
}
</style>
