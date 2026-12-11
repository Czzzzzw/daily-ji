import { createRouter, createWebHashHistory } from 'vue-router'

// hash 模式：GitHub Pages 项目页无需服务端 rewrite
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/today' },
    { path: '/today', name: 'today', component: () => import('@/views/TodayView.vue'), meta: { tab: 'today' } },
    { path: '/calendar', name: 'calendar', component: () => import('@/views/CalendarView.vue'), meta: { tab: 'calendar' } },
    { path: '/stats', name: 'stats', component: () => import('@/views/StatsView.vue'), meta: { tab: 'stats' } },
    { path: '/mine', name: 'mine', component: () => import('@/views/MineView.vue'), meta: { tab: 'mine' } },
    { path: '/habit-manage', name: 'habit-manage', component: () => import('@/views/HabitManageView.vue') },
    { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue') },
    { path: '/about', name: 'about', component: () => import('@/views/AboutView.vue') }
  ],
  scrollBehavior() {
    return { top: 0 }
  }
})

export default router
