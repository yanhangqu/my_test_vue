import { fileURLToPath, URL } from 'node:url'
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'node:path'
// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    createSvgIconsPlugin({
      iconDirs: [path.resolve(process.cwd(), 'src/assets/icons')],
      symbolId: 'icon-[dir]-[name]',
      svgoOptions: true, // 自动优化SVG
      hotReload: true
    })
  ],
  css: {
    postcss: './postcss.config.js' // 指定 PostCSS 配置文件
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  optimizeDeps: {
    exclude: ['@ffmpeg/ffmpeg'],
    include: ['vue-virtual-scroll-grid', 'vuedraggable']
  },
  server: {
    proxy: {
      // 详细配置写法
      '/api': {
        //  target: 'http://192.168.110.94:8088',
        // target: 'http://quyanhang.natapp1.cc/',
        // target: 'https://apitest.astrowit.net',
        target: 'https://servertest.starfilmai.com',
        // target: 'http://hxtest.aiweida.cn',
        changeOrigin: true,
        secure: false,
        proxyTimeout: 3000000,
        timeout: 3000000,
        rewrite: path => path.replace(/^\/api/, ''),
        configure: proxy => {
          proxy.on('error', err => {
            console.error('代理错误:', err)
          })
          proxy.on('proxyReq', proxyReq => {
            console.log('请求代理到:', proxyReq.path)
          })
        }
      }
    }
  }
})
