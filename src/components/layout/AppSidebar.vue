<template>
  <el-aside class="app-sidebar">
    <div class="logo"></div>
    <el-scrollbar class="scrollbar">
      <tree-menu :menus="menus" />
    </el-scrollbar>
    <RightInfo v-if="userStore.token" />
    <div class="flex-center bottom-box">
      <el-button class="btn enter-btn" @click="goToLogin" v-if="!userInfo?.userId"
        >进入星球</el-button
      >
      <div class="avatar">
        <img :src="userStore.userInfo.avatar" @click="goToPersonalCenter" v-if="userInfo?.userId" />
      </div>
      <div class="link-text" @click="goToGuide">
        <div
          class="phone-icon-container"
          @mouseenter="showQrCode = true"
          @mouseleave="showQrCode = false"
        >
          <SvgIcon name="index-phone" />
          <!-- 二维码弹窗 -->
          <div v-if="showQrCode" class="qr-code-popup">
            <div class="flex-center">
              <div class="qr-code-item">
                <div>
                  <img src="@/assets/images/index/qrcode-android.png" alt="安卓端" />
                </div>
                <p>安卓端</p>
              </div>
              <div class="qr-code-item">
                <div><img src="@/assets/images/index/qrcode-ios.png" alt="iOS端" /></div>
                <p>iOS端</p>
              </div>
            </div>
            <div class="popup-content">
              <h3>恒星AI APP上线啦！</h3>
              <p>扫码下载手机端，让大千世界的你闪闪发光</p>
            </div>
          </div>
        </div>
        <div class="user-agreement-container" @click="showAgreement = !showAgreement">
          <SvgIcon name="index-circle" size="20" />
        </div>
        <!-- 协议弹窗组件 -->
        <div v-if="showAgreement" class="agreement-popup-overlay" @click="showAgreement = false">
          <div class="agreement-popup" @click.stop="">
            <div class="popup-content">
              <div
                class="agreement-item"
                v-for="item in protocols"
                :key="item.id"
                @click="goToProtocol(item.path)"
              >
                <h4>{{ item.title }}</h4>
              </div>
              <div class="legal-info">
                <p><strong>ICP备案：</strong>京ICP备2025133275号-12</p>
                <p><strong>开发者：</strong>北京智慧恒星科技有限公司</p>
              </div>
              <div class="logout" @click="handleLogout">退出登录</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </el-aside>
</template>

<script setup lang="ts">
import TreeMenu from '@/components/common/TreeMenu.vue'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { UserInfo } from '@/types/auth'
import { useUserStore } from '@/store/user'
import { logout } from '@/api/user'
import SvgIcon from '../SvgIcon.vue'
import RightInfo from '../common/RightInfo.vue'
const userStore = useUserStore()
let userInfo: UserInfo = computed(() => userStore.userInfo)
const showQrCode = ref(false)
const showAgreement = ref(false)
const protocols = [
  {
    id: '0',
    title: '用户服务协议',
    path: 'https://protocol-b.starfilmai.com/hengxing_user_service.html'
  },
  {
    id: '1',
    title: '隐私政策',
    path: 'https://protocol-b.starfilmai.com/app_secret_agreement.html'
  },
  {
    id: '2',
    title: '付费服务协议',
    path: 'https://protocol-b.starfilmai.com/hengxing_pay_service.html'
  },
  {
    id: '3',
    title: 'AI功能使用须知',
    path: 'https://protocol-b.starfilmai.com/aifunction_use_must_know.html'
  }
]
const goToProtocol = (path: string) => {
  window.open(path)
  showAgreement.value = false
}
const handleLogout = async () => {
  try {
    const data = await logout()
    userStore.clearAuth()
    showAgreement.value = false
    router.push({ name: 'Index' })
  } catch (e) {
    console.error('Logout failed:', e)
  }
}
const menus = [
  {
    id: '0',
    title: '首页',
    icon: 'index',
    path: '/'
  },
  {
    id: '01',
    title: 'AI剧本',
    icon: 'drama',
    path: '/aidrama'
  },
  {
    id: '02',
    title: 'AI影视',
    icon: 'aimovie',
    path: '/aimovie'
  },
  {
    id: '05',
    title: 'AI动漫',
    icon: 'aimovie',
    path: '/aianime'
  },
  {
    id: '06',
    title: 'AI电商',
    icon: 'aiecommerce',
    path: '/aiecommerce'
  },
  {
    id: '01',
    title: 'AI视频',
    icon: 'aivideo',
    path: '/aivideo'
  },
  {
    id: '03',
    title: 'AI数字人',
    icon: 'digitalPerson',
    path: '/digitalPerson'
  },
  {
    id: '04',
    title: 'AI音乐',
    icon: 'aimusic',
    path: '/aimusic'
  }
  // {
  //   id: '1',
  //   title: '剧本生成',
  //   icon: 'drama',
  //   path: 'drama',
  //   children: [
  //     {
  //       id: '1-1',
  //       title: '我有创意',
  //       path: '/drama/idea'
  //     },
  //     {
  //       id: '1-2',
  //       title: '我有大纲',
  //       path: '/drama/outline'
  //     },
  //     {
  //       id: '1-3',
  //       title: '我有剧本',
  //       path: '/drama/plot'
  //     }
  //   ]
  // },
  // {
  //   id: '5',
  //   title: '角色场景生成',
  //   icon: 'role',
  //   path: '/drama/scene'
  // },
  // {
  //   id: '2',
  //   title: '视频生成',
  //   icon: 'video',
  //   path: 'video-generate',
  //   children: [
  //     {
  //       id: '2-1',
  //       title: '剧情片生成',
  //       path: '/video-generate/plot'
  //     },
  //     {
  //       id: '2-2',
  //       title: '动漫生成',
  //       path: '/video-generate/anime'
  //     },
  //     {
  //       id: '2-3',
  //       title: '纪录片生成',
  //       path: '/video-generate/documentary'
  //     },
  //     {
  //       id: '2-4',
  //       title: 'MV生成',
  //       path: '/video-generate/mv'
  //     },
  //     {
  //       id: '2-5',
  //       title: '广告生成',
  //       path: '/video-generate/advertise'
  //     }
  //   ]
  // },
  // {
  //   id: '4',
  //   title: 'AI对话',
  //   icon: 'aidialog',
  //   path: 'aidialog'
  // }
  // {
  //   id: '4',
  //   title: '视频',
  //   icon: 'VideoCamera',
  //   path: '/video',
  //   children: [
  //     {
  //       id: '4-1',
  //       title: '视频处理',
  //       path: '/video/edit'
  //     },
  //     {
  //       id: '4-2',
  //       title: '视频加字幕',
  //       path: '/video/player'
  //     }
  //   ]
  // }
]
const router = useRouter()
const goToLogin = () => {
  router.push({ name: 'Login' })
}
const goToPersonalCenter = () => {
  router.push({ name: 'PersonalCenter' })
}
// TODO 使用指南，跟产品确认
const goToGuide = () => {}
</script>

<style scoped lang="scss">
.app-sidebar {
  display: flex;
  flex-direction: column;
  width: 100px;
  min-height: 100vh;
  padding: 30px 0;
  z-index: 1002;
  // background: url('@/assets/images/common/aside.png') center/cover no-repeat;
  // background-image: url('../../assets/images/common/aside.png');
  // background-position: center;
  // background-size: cover;
  // background-repeat: no-repeat;
  .logo {
    width: 66px;
    height: 70px;
    background: url('@/assets/images/common/logo.png') center/contain no-repeat;
    margin: auto;
    margin-bottom: 48px;
  }
  .scrollbar {
    flex: 1;
  }
  .bottom-box {
    position: sticky;
    bottom: 0;
    flex-direction: column;
    .avatar {
      width: 36px;
      height: 36px;
      cursor: pointer;
      margin-bottom: 20px;
      img {
        width: 36px;
        height: 36px;
        border-radius: 50%;
      }
    }
    .enter-btn {
      width: 180px;
      margin-bottom: 20px;
      background: var(--color-button-background-linear-violet);
      border-radius: 50px;
    }
    .link-text {
      font-size: 14px;
      color: #87929c;
      display: flex;
      flex-direction: column;
      gap: 12px;
      align-items: center;
      > div,
      > svg {
        cursor: pointer;
      }
      &:hover {
        color: var(--color-text-primary);
      }
    }
    .phone-icon-container {
      position: relative;
      display: flex;
      align-items: center;
    }

    .qr-code-popup {
      position: fixed;
      bottom: 16px;
      left: 100px;
      width: 580px;
      height: 460px;
      background-color: #1a1a1a;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      z-index: 9999999;
      color: white;
      margin-left: 10px;
      .flex-center {
        gap: 60px;
        width: 560px;
        height: 314px;
        background: #15161a;
      }
      .qr-code-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        > div {
          padding: 10px;
          background: white;
          border-radius: 10px;
          margin-bottom: 20px;
        }
      }

      .qr-code-item img {
        width: 160px;
        height: 160px;
        border-radius: 8px;
        margin-bottom: 10px;
        cursor: pointer;
      }

      .qr-code-item p {
        font-size: 18px;
        color: white;
        text-align: center;
      }

      .popup-content {
        text-align: center;
        margin-top: 30px;
      }

      .popup-content h3 {
        font-size: 20px;
        margin-bottom: 10px;
        color: #fff;
      }

      .popup-content p {
        font-size: 14px;
        color: #ccc;
        line-height: 1.5;
      }
    }

    .user-agreement-container {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .agreement-text {
      font-size: 14px;
    }

    .agreement-popup-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 1000;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    /* 弹窗样式 */
    .agreement-popup {
      left: 100px;
      bottom: 16px;
      position: fixed;
      width: 280px;
      height: 290px;
      background: #1c1e22;
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
      z-index: 1000;
      overflow: hidden;
      color: white;
      .popup-content {
        padding: 10px;
        overflow-y: auto;
      }
      .agreement-item h4 {
        font-size: 16px;
        padding: 10px;
        &:hover {
          background: var(--color-button-background-transparent);
          border-radius: 10px;
        }
      }

      .legal-info {
        margin-top: 10px;
        padding: 0 10px;
        border-radius: 8px;
        font-size: 12px;
        color: #e0f5ff99;
      }

      .logout {
        padding: 10px;
        font-size: 16px;
      }

      .popup-footer {
        padding: 20px;
        text-align: center;
      }

      .confirm-btn {
        color: white;
        border: none;
        padding: 12px 24px;
        border-radius: 8px;
        font-size: 16px;
        cursor: pointer;
        transition: all 0.3s ease;
      }
    }
  }
}
</style>
