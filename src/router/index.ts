import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/start',
    name: 'Start',
    component: () => import('@/views/StartPageLayout.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/UserLogin.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    component: () => import(/* webpackPreload: true */ '@/views/MainLayout.vue'),
    redirect: '/',
    children: [
      {
        path: '/',
        name: 'Index',
        component: () => import(/* webpackPreload: true */ '@/views/IndexLayout.vue'),
        meta: {
          title: '首页'
        }
      },
      {
        path: '/video-detail',
        name: 'VideoDetail',
        component: () => import('@/views/VideoDetail.vue')
      },
      {
        path: '/personal-center',
        name: 'PersonalCenter',
        component: () => import('@/views/auth/PersonalCenter.vue')
      },
      {
        path: '/personal-settings',
        name: 'PersonalSettings',
        component: () => import('@/views/auth/PersonalSettings.vue')
      },
      {
        path: 'aidrama',
        name: 'AIDrama',
        redirect: '/aidrama/idea',
        children: [
          {
            path: 'idea',
            name: 'AIDaramIdea',
            component: () => import('@/views/aidrama/DramaIdea.vue')
          },
          {
            path: 'generate',
            name: 'AIDaramGenerate',
            component: () => import('@/views/aidrama/AIDaramGenerate.vue')
            // meta: {
            //   keepAlive: true, // 启用缓存
            //   componentName: 'AIDaramGenerate' // 组件名称，用于 keep-alive 的 include
            // }
          },
          {
            path: 'generate2',
            name: 'ScriptGenerate',
            component: () => import('@/views/aidrama/ScriptGenerate.vue')
          }
        ]
      },
      {
        path: 'aianime',
        name: 'AIAnime',
        redirect: '/aianime/idea',
        children: [
          {
            path: 'idea',
            name: 'AIAnimeIdea',
            component: () => import('@/views/aianime/AnimeLayout.vue')
          },
          {
            path: 'script',
            name: 'AIAnimeScript',
            component: () => import('@/views/aianime/AnimeLayout.vue')
          },
          {
            path: 'role',
            name: 'AIAnimeRole',
            component: () => import('@/views/aianime/AnimeLayout.vue')
          },
          {
            path: 'shot',
            name: 'AIAnimeShot',
            component: () => import('@/views/aianime/AnimeLayout.vue')
          },
          {
            path: 'video',
            name: 'AIAnimeVideo',
            component: () => import('@/views/aianime/AnimeLayout.vue')
          }
        ]
      },
      {
        path: 'aiecommerce',
        name: 'AIEcommerce',
        component: () => import('@/views/aiecommerce/EcommerceLayout.vue')
      },
      {
        path: '/ai-ecommerce-video',
        name: 'AIEcommerceVideo',
        component: () => import('@/components/ai-commerce/EcommerceVideo.vue')
      },
      {
        path: 'aimovie',
        name: 'AIMovie',
        redirect: '/aimovie/idea',
        children: [
          {
            path: 'idea',
            name: 'AIMovieIdea',
            component: () => import('@/views/aimovie/MovieLayout.vue')
          },
          {
            path: 'script',
            name: 'AIMovieScript',
            component: () => import('@/views/aimovie/MovieLayout.vue')
          },
          {
            path: 'role',
            name: 'AIMovieRole',
            component: () => import('@/views/aimovie/MovieLayout.vue')
          },
          {
            path: 'shot',
            name: 'AIMovieShot',
            component: () => import('@/views/aimovie/MovieLayout.vue')
          },
          {
            path: 'video',
            name: 'AIMovieVideo',
            component: () => import('@/views/aimovie/MovieLayout.vue')
          }
        ]
      },
      { path: 'aimusic', name: 'AIMusic', component: () => import('@/views/aimusic/AIMusic.vue') },
      { path: 'aivideo', name: 'AIVideo', component: () => import('@/views/aivideo/Index.vue') },
      {
        path: 'digitalPerson',
        name: 'digitalPerson',
        component: () => import('@/views/digitalPerson/Index.vue')
      },
      {
        path: 'drama',
        name: 'Drama',
        children: [
          {
            path: 'idea',
            redirect: '/drama/idea/des',
            children: [
              // {
              //   path: 'des',
              //   name: 'AIDialog',
              //   component: () => import('@/views/dialog/AIDialog.vue')
              // },
              {
                path: 'des',
                name: 'DaramIdea',
                component: () => import('@/views/drama/DramaIdea.vue')
              },
              {
                path: 'generate',
                name: 'DaramIdeaGenerate',
                component: () => import('@/views/drama/DramaIdeaGenerate.vue')
              },
              {
                path: 'generate2',
                name: 'DaramIdeaGenerate2',
                component: () => import('@/views/drama/DramaIdeaGenerate2.vue')
              },
              {
                path: 'generate3',
                name: 'DaramIdeaGenerate3',
                component: () => import('@/views/drama/DramaIdeaGenerate3.vue')
              }
            ]
          },
          {
            path: 'outline',
            redirect: '/drama/outline/blank',
            children: [
              {
                path: 'blank',
                name: 'DaramOutline',
                component: () => import('@/views/drama/DramaOutline.vue')
              },
              {
                path: 'generate',
                name: 'DaramOultineGenerate',
                component: () => import('@/views/drama/DramaIdeaGenerate.vue')
              },
              {
                path: 'generate2',
                name: 'DaramOutlineGenerate2',
                component: () => import('@/views/drama/DramaIdeaGenerate2.vue')
              },
              {
                path: 'generate3',
                name: 'DaramOutlineGenerate3',
                component: () => import('@/views/drama/DramaIdeaGenerate3.vue')
              }
            ]
          },
          {
            path: 'plot',
            redirect: '/drama/plot/generate',
            children: [
              {
                path: 'generate',
                name: 'DramaPlotGenerate',
                component: () => import('@/views/drama/DramaIdeaGenerate2.vue')
              }
            ]
          }
        ]
      },
      {
        path: 'video-generate',
        name: 'VideoGenerate',
        children: [
          {
            path: ':type',
            redirect: '/video-generate/',
            children: [
              {
                path: '',
                name: 'PlotGenerate',
                component: () => import('@/views/video/PlotGenerate.vue')
              },
              {
                path: 'generate2',
                name: 'PlotGenerate2',
                component: () => import('@/views/video/PlotGenerate2.vue')
              },
              {
                path: 'generate3',
                name: 'PlotGenerate3',
                component: () => import('@/views/video/PlotGenerate3.vue')
              }
            ]
          }
        ]
      }
      // 视频模块
      // {
      //   path: 'video',
      //   name: 'Video',
      //   children: [
      //     {
      //       path: 'edit',
      //       name: 'VideoEdit',
      //       component: () => import('@/views/video/VideoEdit.vue')
      //     },
      //     {
      //       path: 'player',
      //       name: 'VideoPlayer',
      //       component: () => import('@/views/video/VideoPlayer.vue')
      //     }
      //   ]
      // },
    ]
  },
  {
    path: '/user',
    name: 'User',
    component: () => import('@/views/user/UserInfo.vue'),
    meta: { requiresAuth: true, roles: ['admin'] }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFoundPage.vue')
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

router.beforeEach((to, from, next) => {
  // 可以在这里根据业务逻辑动态设置缓存
  console.log(`从 ${from.name} 跳转到 ${to.name}`)
  console.log(`当前页面是否需要缓存: ${to.meta.keepAlive}`)
  next()
})

// 启用路由守卫

export default router
