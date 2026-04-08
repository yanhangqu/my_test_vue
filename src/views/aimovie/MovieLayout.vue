<template>
  <div class="movie-layout page-container" :key="$route.params.type">
    <div class="content">
      <div class="detail">
        <div class="tab flex-center">
          <RadioButtonGroup v-model="selectedOption" :options="buttonOptions" />
        </div>
      </div>
      <component
        :is="curComponent"
        :episodeItems="plotInfo.episodes"
        :filmId="filmId"
        @get-drama-name="handleGetDramaName"
        :is-hide-script="true"
      ></component>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch, computed } from 'vue'
import RadioButtonGroup from '@/components/common/RadioButtonGroup.vue'
import MovieIdea from '@/components/ai-movie/MovieIdea.vue'
import MovieScript from '@/components/ai-movie/MovieScript.vue'
import MovieRole from '@/components/ai-movie/MovieRole.vue'
import ShotLayout from '@/components/ai-movie/ShotLayout.vue'
import MovieShot from '@/components/ai-movie/ShotTextLayout.vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
const userStore = useUserStore()
const route = useRoute()
const router = useRouter()
let curComponent = ref(MovieIdea)
const selectedOption = ref('idea')
let filmId = ref(route.query.id)
// 定义路由映射配置
const routeConfig = {
  idea: {
    component: MovieIdea,
    routeName: 'AIMovieIdea',
    requiresAuth: false
  },
  script: {
    component: MovieScript,
    routeName: 'AIMovieScript',
    requiresAuth: true
  },
  role: {
    component: MovieRole,
    routeName: 'AIMovieRole',
    requiresAuth: true
  },
  shot: {
    component: MovieShot,
    routeName: 'AIMovieShot',
    requiresAuth: true
  },
  video: {
    component: ShotLayout,
    routeName: 'AIMovieVideo',
    requiresAuth: true
  }
}
// 优化后的 watch
watch(selectedOption, newVal => {
  const config = routeConfig[newVal]
  // 检查配置是否存在
  if (!config) {
    console.warn(`Unknown route option: ${newVal}`)
    return
  }
  // 检查是否需要认证
  if (config.requiresAuth && !userStore.token) {
    router.push({ name: 'Login' })
    return
  }
  // 设置组件
  curComponent.value = config.component
  // 路由跳转
  const routeParams = {
    name: config.routeName,
    query: {
      id: route.query.id,
      existed: route.query.existed,
      generated: route.query.generated,
      from: route.query.from
    }
  }
  // 对于不需要传递查询参数的路由（如 idea），可以简化
  if (newVal === 'idea') {
    delete routeParams.query
  }
  router.push(routeParams)
})
// 路由映射配置
const routeMapping = {
  idea: { component: MovieIdea, value: 'idea' },
  script: { component: MovieScript, value: 'script' },
  role: { component: MovieRole, value: 'role' },
  shot: { component: MovieShot, value: 'shot' },
  video: { component: ShotLayout, value: 'video' }
} as const

// 优化后的 watch
watch(
  () => route.query.id,
  (to, from) => {
    // 查找匹配的路由类型
    const matchedRoute = Object.entries(routeMapping).find(([key]) => route.path.includes(key))
    if (matchedRoute) {
      const [routeKey, config] = matchedRoute
      curComponent.value = config.component
      selectedOption.value = config.value
      // 特殊处理 role 路由
      // if (routeKey === 'role') {
      filmId.value = route.query.id as string
      // }
    } else {
      console.warn(`Unknown route path: ${newVal}`)
    }
  },
  { immediate: true, deep: true }
)
let plotInfo = ref({
  name: '',
  episodes: []
})

// TODO 通过上一个页面传过来
// let dramaName = ref('随意吧')
const handleGetDramaName = (name: string) => {
  plotInfo.value.name = name
}
// 提取为计算属性，自动响应 route.query 的变化
const buttonOptions = computed(() => {
  const hasId = !!route.query.id
  const isExisted = !!route.query.existed
  const hasGenerated = route.query.generated
  const isFromMovie = route.query.from === 'movie'

  const baseOptions = [
    { value: 'role', label: '角色场景', disabled: !hasId || !hasGenerated || hasGenerated === '0' },
    { value: 'shot', label: '故事板', disabled: !hasId || !hasGenerated || hasGenerated === '0' },
    { value: 'video', label: '创建视频', disabled: !hasId || !hasGenerated || hasGenerated === '0' }
  ]

  if (route.query.from) {
    if (isFromMovie) {
      baseOptions.unshift({ value: 'script', label: '剧本', disabled: !hasId })
    }
  } else {
    baseOptions.unshift({ value: 'script', label: '剧本', disabled: !hasId })
  }
  // 如果不是已存在的项目，添加"想法"选项
  if (!isExisted) {
    baseOptions.unshift({ value: 'idea', label: '想法' })
  }

  return baseOptions
})
</script>

<style lang="scss" scoped>
:deep(.loading-overlay) {
  top: 0px !important;
}
.movie-layout {
  height: 100%;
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
  .content {
    height: 100%;
    .detail {
      font-size: 18px;
      .tab {
        padding-bottom: 12px;
        :deep(.radio-button-group) {
          gap: 0;
          .radio-btn {
            margin: 0 12px;
            min-width: 80px;
            height: 36px;
            font-size: 18px;
            border-radius: 10px;
            background: none;
            color: white;
            &.active,
            &:hover {
              background: var(--color-button-background-transparent);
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
</style>
