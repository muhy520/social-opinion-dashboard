<script setup>
/**
 * 舆情监控看板首页
 * 包含：统计概览、话题热度排行、情感趋势、关键词云、情感分布
 */
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useOpinionStore } from '../stores/opinion'
import { ElCard, ElRow, ElCol, ElTag, ElSkeleton } from 'element-plus'
import TopicHotChart from '../components/TopicHotChart.vue'
import SentimentTrendChart from '../components/SentimentTrendChart.vue'
import SentimentPie from '../components/SentimentPie.vue'
import WordCloud from '../components/WordCloud.vue'
import { 
  TrendCharts, ChatDotRound, Star, Warning, 
  ArrowUp, ArrowDown, Minus, View
} from '@element-plus/icons-vue'

const store = useOpinionStore()
const router = useRouter()

// 初始化加载
onMounted(async () => {
  await Promise.all([
    store.fetchOverview(),
    store.fetchTopics({ pageSize: 10 }),
    store.fetchSentimentTrends(),
    store.fetchKeywords(),
    store.fetchPlatformStats()
  ])
})

// 统计卡片数据
const statsCards = computed(() => {
  const o = store.overview
  return [
    {
      title: '监测话题',
      value: o.totalTopics || 0,
      icon: TrendCharts,
      color: '#409EFF',
      bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      title: '舆情总量',
      value: o.totalComments || 0,
      icon: ChatDotRound,
      color: '#67C23A',
      bg: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)'
    },
    {
      title: '累计热度',
      value: o.totalHot || 0,
      icon: Star,
      color: '#E6A23C',
      bg: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
    {
      title: '负面预警',
      value: o.sentimentDistribution?.negative || 0,
      icon: Warning,
      color: '#F56C6C',
      bg: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    }
  ]
})

// 趋势图标映射
const trendIcon = (trend) => {
  const map = { rising: ArrowUp, falling: ArrowDown, stable: Minus }
  return map[trend] || Minus
}

const trendColor = (trend) => {
  const map = { rising: '#67C23A', falling: '#F56C6C', stable: '#909399' }
  return map[trend] || '#909399'
}

// 跳转详情
const goToDetail = (id) => {
  router.push(`/topics/${id}`)
}

// 热门话题（前10个）
const topTopics = computed(() => store.topics.slice(0, 10))

// 平台热度图表配置
const platformChartData = computed(() => {
  const stats = store.platformStats
  return {
    tooltip: { trigger: 'axis' },
    series: [{
      type: 'bar',
      data: stats.map(s => s.hot_sum),
      itemStyle: {
        color: new (echartsFromImport()).graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#409EFF' },
          { offset: 1, color: '#66b1ff' }
        ]),
        borderRadius: [4, 4, 0, 0]
      },
      barWidth: '40%'
    }]
  }
})

import * as echarts from 'echarts'
const echartsFromImport = () => echarts

// 平台分布柱图
const platformBarChartOption = computed(() => {
  const stats = store.platformStats
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '20px',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: stats.map(s => s.platform),
      axisLine: { lineStyle: { color: '#ddd' } }
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#f0f0f0' } }
    },
    series: [{
      type: 'bar',
      data: stats.map(s => s.hot_sum),
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#409EFF' },
          { offset: 1, color: '#66b1ff' }
        ]),
        borderRadius: [4, 4, 0, 0]
      },
      barWidth: '50%',
      label: { show: true, position: 'top' }
    }]
  }
})
</script>

<template>
  <div class="dashboard">
    <!-- 统计概览卡片 -->
    <el-row :gutter="16" class="stats-row">
      <el-col :xs="12" :sm="12" :md="6" v-for="(card, idx) in statsCards" :key="idx">
        <div class="stat-card" :style="{ background: card.bg }">
          <div class="stat-icon">
            <el-icon :size="32"><component :is="card.icon" /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ card.value.toLocaleString() }}</div>
            <div class="stat-title">{{ card.title }}</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 第二行：话题热度 + 情感分布 -->
    <el-row :gutter="16" class="chart-row">
      <el-col :xs="24" :md="16">
        <div class="dashboard-card">
          <div class="card-header">
            <div class="card-title">🔥 话题热度排行 TOP10</div>
            <el-button link type="primary" @click="router.push('/topics')">查看全部</el-button>
          </div>
          <TopicHotChart :topics="topTopics" height="400px" />
        </div>
      </el-col>
      <el-col :xs="24" :md="8">
        <div class="dashboard-card">
          <div class="card-header">
            <div class="card-title">📊 情感分布</div>
          </div>
          <SentimentPie :data="store.overview.sentimentDistribution || {}" height="280px" />
          
          <!-- 热门趋势话题 -->
          <div class="trending-section" style="margin-top: 20px;">
            <div class="card-title" style="font-size: 14px; margin-bottom: 12px;">📈 上升趋势话题</div>
            <div class="trending-list">
              <div 
                v-for="(topic, idx) in store.overview.trendingTopics?.slice(0, 5) || []" 
                :key="topic.id || idx"
                class="trending-item"
                @click="goToDetail(topic.id)"
              >
                <span class="rank" :class="'rank-' + (idx + 1)">{{ idx + 1 }}</span>
                <span class="topic-name">{{ topic.topic_name }}</span>
                <el-tag 
                  size="small" 
                  :style="{ color: trendColor(topic.trend), borderColor: trendColor(topic.trend) }"
                >
                  <el-icon><component :is="trendIcon(topic.trend)" /></el-icon>
                  {{ topic.hot_value }}
                </el-tag>
              </div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 第三行：关键词云 + 平台统计 -->
    <el-row :gutter="16" class="chart-row">
      <el-col :xs="24" :md="14">
        <div class="dashboard-card">
          <div class="card-header">
            <div class="card-title">☁️ 关键词云分析</div>
            <div class="legend">
              <span class="legend-item"><span class="dot green"></span>正面</span>
              <span class="legend-item"><span class="dot blue"></span>中性</span>
              <span class="legend-item"><span class="dot red"></span>负面</span>
            </div>
          </div>
          <WordCloud :words="store.keywords" height="400px" />
        </div>
      </el-col>
      <el-col :xs="24" :md="10">
        <div class="dashboard-card">
          <div class="card-header">
            <div class="card-title">🌐 平台热度分布</div>
          </div>
          <EChart :option="platformBarChartOption" height="400px" />
        </div>
      </el-col>
    </el-row>

    <!-- 第四行：情感趋势 -->
    <el-row :gutter="16" class="chart-row">
      <el-col :span="24">
        <div class="dashboard-card">
          <div class="card-header">
            <div class="card-title">📈 情感趋势分析（近7天）</div>
          </div>
          <SentimentTrendChart :trends="store.sentimentTrends" height="350px" />
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.dashboard {
  min-height: 100%;
}

.stats-row {
  margin-bottom: 16px;
}

.chart-row {
  margin-bottom: 16px;
}

.stat-card {
  border-radius: 10px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  color: #fff;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  cursor: pointer;
}
.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  width: 56px;
  height: 56px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.2;
}

.stat-title {
  font-size: 13px;
  opacity: 0.9;
  margin-top: 4px;
}

/* 热门话题列表 */
.trending-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.trending-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: #f9f9f9;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}
.trending-item:hover {
  background: #ecf5ff;
}

.rank {
  width: 22px;
  height: 22px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  background: #e0e0e0;
  color: #666;
}
.rank-1 { background: #ff4d4f; color: #fff; }
.rank-2 { background: #fa8c16; color: #fff; }
.rank-3 { background: #fadb14; color: #fff; }

.topic-name {
  flex: 1;
  font-size: 13px;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 词云图例 */
.legend {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #666;
}
.legend-item {
  display: flex;
  align-items: center;
  gap: 4px;
}
.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}
.dot.green { background: #67C23A; }
.dot.blue { background: #409EFF; }
.dot.red { background: #F56C6C; }

/* 响应式 */
@media (max-width: 768px) {
  .stat-card {
    padding: 16px;
    gap: 12px;
  }
  .stat-value {
    font-size: 22px;
  }
  .stat-icon {
    width: 44px;
    height: 44px;
  }
}
</style>
