import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

import ElementPlus from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import 'element-plus/dist/index.css' // 引入样式文件
import './assets/styles/common.scss'
import './assets/styles/element.scss'
import './assets/styles/button.scss'
import './assets/main.scss'
import App from './App.vue'
import router from './router'
import 'virtual:svg-icons-register'
import SvgIcon from '@/components/SvgIcon.vue'
const app = createApp(App)

// 全局注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}
app.component('SvgIcon', SvgIcon)
const store = createPinia()
store.use(piniaPluginPersistedstate) // 注册持久化插件
app.use(store)
app.use(router)
app.use(ElementPlus, {
  locale: zhCn
})

app.mount('#app')
