<template>
  <el-main
    class="app-main"
    ref="mainContainerRef"
    :class="
      route.name === 'AIDaramIdea' ||
      route.name === 'AIDaramGenerate' ||
      route.name === 'AIMovieIdea' ||
      route.name === 'AIMovieScript' ||
      route.name === 'AIMovieRole' ||
      route.name === 'AIMovieVideo' ||
      route.name === 'AIMovieShot' ||
      route.name === 'AIAnimeIdea' ||
      route.name === 'AIAnimeScript' ||
      route.name === 'AIAnimeRole' ||
      route.name === 'AIAnimeVideo' ||
      route.name === 'AIAnimeShot' ||
      route.name === 'AIEcommerce' ||
      route.name === 'ScriptGenerate'
        ? 'no-scroll'
        : ''
    "
  >
    <!-- <el-breadcrumb separator="/" class="breadcrumb" v-if="route.name !== 'Index'">
      <el-breadcrumb-item v-for="item in breadcrumbs" :key="item.path">
        {{ item.meta.title }}
      </el-breadcrumb-item>
    </el-breadcrumb> -->

    <div class="content-wrapper">
      <router-view v-slot="{ Component }">
        <transition name="fade-transform" mode="out-in">
          <!-- <keep-alive :include="['AIDaramGenerate']"> -->
          <component :is="Component" />
          <!-- </keep-alive> -->
        </transition>
      </router-view>
    </div>
  </el-main>
</template>

<script setup>
import { computed, provide, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/store/user'
const userStore = useUserStore()
const route = useRoute()
const breadcrumbs = computed(() => {
  const matched = route.matched.filter(item => item.meta && item.meta.title)
  return matched
})

const mainContainerRef = ref(null)

// 提供滚动容器引用
provide('mainContainerRef', mainContainerRef)
</script>

<style scoped>
.app-main {
  flex: 1;
  position: relative;
  /* TODO */
  /* padding: 35px 0 20px 0; */
  padding: 0;
  padding-top: 12px;
  padding-left: 20px;
}

.no-scroll {
  overflow: visible;
}

.breadcrumb {
  margin-bottom: 20px;
}
.content-wrapper {
  height: 100%;
  border-radius: 4px;
}

/* 过渡动画 */
.fade-transform-leave-active,
.fade-transform-enter-active {
  transition: all 0.3s;
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
