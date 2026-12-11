import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useDataStore } from './stores/data'
import './assets/global.css'

const app = createApp(App)
app.use(createPinia())
app.use(router)

// 初始化深色模式
useDataStore().applyDarkMode()

app.mount('#app')
