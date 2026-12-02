/**
 * Vue Router 路由配置
 */
import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../views/Dashboard.vue'),
    meta: { title: '舆情监控看板', icon: 'DataBoard' }
  },
  {
    path: '/topics',
    name: 'Topics',
    component: () => import('../views/Topics.vue'),
    meta: { title: '话题列表', icon: 'List' }
  },
  {
    path: '/topics/:id',
    name: 'TopicDetail',
    component: () => import('../views/TopicDetail.vue'),
    meta: { title: '话题详情', hidden: true }
  },
  {
    path: '/analysis',
    name: 'Analysis',
    component: () => import('../views/Analysis.vue'),
    meta: { title: '深度分析', icon: 'TrendCharts' }
  },
  {
    path: '/platforms',
    name: 'Platforms',
    component: () => import('../views/Platforms.vue'),
    meta: { title: '平台对比', icon: 'Share' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  document.title = to.meta.title ? `${to.meta.title} - 舆情监控看板` : '舆情监控看板'
  next()
})

export default router
