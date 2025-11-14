/*
 * @Author: lichenghao 1660831196@qq.com
 * @Date: 2025-11-14 10:42:57
 * @LastEditors: lichenghao 1660831196@qq.com
 * @LastEditTime: 2025-11-14 14:26:00
 * @FilePath: \NestJs\elpis-system\src\main.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { globalErrorHandler } from '@/utils/errorHandler'

const app = createApp(App)

// 注册 Element Plus 图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 注册全局错误处理
app.config.errorHandler = globalErrorHandler

// 捕获未处理的 Promise 拒绝
window.addEventListener('unhandledrejection', event => {
  console.error('未处理的 Promise 拒绝:', event.reason)
  // 可以在这里调用错误处理函数
})

app.use(createPinia())
app.use(router)
app.use(ElementPlus)

app.mount('#app')
