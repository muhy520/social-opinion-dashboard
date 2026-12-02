<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  DataBoard, List, TrendCharts, Share, Odometer, Menu, Connection
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

// 侧边栏菜单配置
const menuItems = [
  { path: '/dashboard', title: '舆情监控看板', icon: 'DataBoard' },
  { path: '/topics', title: '话题列表', icon: 'List' },
  { path: '/analysis', title: '深度分析', icon: 'TrendCharts' },
  { path: '/platforms', title: '平台对比', icon: 'Share' }
]

const isActive = (path) => {
  if (path === '/dashboard') {
    return route.path === '/' || route.path === '/dashboard'
  }
  return route.path.startsWith(path)
}

const activeMenu = computed(() => {
  if (route.path.startsWith('/topics')) return '/topics'
  if (route.path.startsWith('/dashboard') || route.path === '/') return '/dashboard'
  if (route.path.startsWith('/analysis')) return '/analysis'
  if (route.path.startsWith('/platforms')) return '/platforms'
  return '/dashboard'
})

const navigateTo = (path) => {
  router.push(path)
}
</script>

<template>
  <el-container class="app-container">
    <!-- 侧边栏 -->
    <el-aside width="220px" class="sidebar">
      <div class="logo">
        <el-icon :size="28" color="#409EFF"><Odometer /></el-icon>
        <span>舆情监控</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        class="sidebar-menu"
        background-color="#001529"
        text-color="#ffffffa6"
        active-text-color="#ffffff"
      >
        <el-menu-item
          v-for="item in menuItems"
          :key="item.path"
          :index="item.path"
          @click="navigateTo(item.path)"
        >
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.title }}</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <!-- 主内容区 -->
    <el-container>
      <!-- 顶部导航 -->
      <el-header class="header">
        <div class="header-left">
          <el-icon class="menu-toggle"><Menu /></el-icon>
          <span class="page-title">{{ route.meta.title || '舆情监控看板' }}</span>
        </div>
        <div class="header-right">
          <el-tag type="success" effect="dark" size="small">
            <el-icon><el-icon-Connection /></el-icon>
            实时监测中
          </el-tag>
          <span class="update-time">最后更新: {{ new Date().toLocaleTimeString() }}</span>
        </div>
      </el-header>

      <!-- 内容 -->
      <el-main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<style>
.app-container {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.sidebar {
  background: linear-gradient(180deg, #001529 0%, #002140 100%);
  transition: all 0.3s;
  overflow-y: auto;
}

.sidebar::-webkit-scrollbar {
  width: 6px;
}
.sidebar::-webkit-scrollbar-thumb {
  background: #ffffff20;
  border-radius: 3px;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  border-bottom: 1px solid #ffffff10;
}

.sidebar-menu {
  border-right: none !important;
}

.sidebar-menu .el-menu-item {
  height: 50px;
  line-height: 50px;
}

.sidebar-menu .el-menu-item.is-active {
  background: linear-gradient(90deg, #409EFF 0%, #66b1ff 100%) !important;
}

.header {
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.menu-toggle {
  font-size: 20px;
  cursor: pointer;
  color: #666;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.update-time {
  font-size: 12px;
  color: #999;
}

.main-content {
  background: #f0f2f5;
  padding: 20px;
  overflow-y: auto;
}

/* 页面切换动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
