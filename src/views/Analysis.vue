<script setup>
/**
 * 深度分析页面
 */
import { onMounted, ref, computed } from 'vue'
import { useOpinionStore } from '../stores/opinion'
import SentimentTrendChart from '../components/SentimentTrendChart.vue'
import SentimentPie from '../components/SentimentPie.vue'
import WordCloud from '../components/WordCloud.vue'
import * as echarts from 'echarts'

const store = useOpinionStore()

// 时间选择
const timeRange = ref('7')

onMounted(async () => {
  await Promise.all([
    store.fetchSentimentTrends({ days: timeRange.value }),
    store.fetchKeywords(),
    store.fetchOverview()
  ])
})

const refreshData = async () => {
  await store.fetchSentimentTrends({ days: timeRange.value })
}

// 整体情感分布
const overallSentiment = computed(() => store.overview.sentimentDistribution || {})

// 情感分布柱图
const sentimentBarOption = computed(() => {
  const trend = store.sentimentTrends
  return {
    tooltip: { trigger: 'axis' },
    legend: { data: ['正面', '中性', '负面'] },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '40px', containLabel: true },
    xAxis: { type: 'category', data: trend.map(t => t.stat_date) },
    yAxis: { type: 'value' },
    series: [
      { name: '正面', type: 'bar', stack: 'total', data: trend.map(t => t.positive_count), itemStyle: { color: '#67C23A' } },
      { name: '中性', type: 'bar', stack: 'total', data: trend.map(t => t.neutral_count), itemStyle: { color: '#909399' } },
      { name: '负面', type: 'bar', stack: 'total', data: trend.map(t => t.negative_count), itemStyle: { color: '#F56C6C' } }
    ]
  }
})

import EChart from '../components/EChart.vue'

// 关键词热度排行（TOP20）
const keywordRankOption = computed(() => {
  const sorted = [...store.keywords].sort((a, b) => a.weight - b.weight).slice(-20)
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '8%', bottom: '3%', top: '3%', containLabel: true },
    xAxis: { type: 'value' },
    yAxis: { 
      type: 'category', 
      data: sorted.map(k => k.keyword),
      axisLabel: {
        formatter: (v) => v.length > 10 ? v.slice(0, 10) + '...' : v
      }
    },
    series: [{
      type: 'bar',
      data: sorted.map(k => k.weight),
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#409EFF' },
          { offset: 1, color: '#66b1ff' }
        ]),
        borderRadius: [0, 4, 4, 0]
      },
      barWidth: 14
    }]
  }
})
</script>

<template>
  <div class="analysis-page">
    <!-- 时间筛选 -->
    <div class="dashboard-card" style="margin-bottom: 16px;">
      <div class="filter-bar">
        <span class="label">分析周期：</span>
        <el-radio-group v-model="timeRange" @change="refreshData">
          <el-radio-button label="3">近3天</el-radio-button>
          <el-radio-button label="7">近7天</el-radio-button>
          <el-radio-button label="14">近14天</el-radio-button>
        </el-radio-group>
        <el-button type="primary" @click="refreshData">🔄 刷新数据</el-button>
      </div>
    </div>

    <!-- 第一行：情感总览 -->
    <el-row :gutter="16">
      <el-col :xs="24" :md="8">
        <div class="dashboard-card">
          <div class="card-header">
            <div class="card-title">🎯 整体情感分布</div>
          </div>
          <SentimentPie :data="overallSentiment" height="280px" />
        </div>
      </el-col>
      <el-col :xs="24" :md="16">
        <div class="dashboard-card">
          <div class="card-header">
            <div class="card-title">📊 情感堆叠柱状图</div>
          </div>
          <EChart :option="sentimentBarOption" height="280px" />
        </div>
      </el-col>
    </el-row>

    <!-- 第二行：趋势 + 关键词排行 -->
    <el-row :gutter="16" style="margin-top: 16px;">
      <el-col :xs="24" :md="14">
        <div class="dashboard-card">
          <div class="card-header">
            <div class="card-title">📈 情感趋势曲线</div>
          </div>
          <SentimentTrendChart :trends="store.sentimentTrends" height="350px" />
        </div>
      </el-col>
      <el-col :xs="24" :md="10">
        <div class="dashboard-card">
          <div class="card-header">
            <div class="card-title">🏆 关键词热度 TOP20</div>
          </div>
          <EChart :option="keywordRankOption" height="350px" />
        </div>
      </el-col>
    </el-row>

    <!-- 第三行：词云 -->
    <div class="dashboard-card" style="margin-top: 16px;">
      <div class="card-header">
        <div class="card-title">☁️ 全局关键词云分析</div>
        <div class="legend">
          <span class="legend-item"><span class="dot green"></span>正面关键词</span>
          <span class="legend-item"><span class="dot blue"></span>中性关键词</span>
          <span class="legend-item"><span class="dot red"></span>负面关键词</span>
        </div>
      </div>
      <WordCloud :words="store.keywords" height="400px" />
    </div>
  </div>
</template>

<style scoped>
.analysis-page {
  min-height: 100%;
}

.filter-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.filter-bar .label {
  font-weight: 500;
  color: #333;
}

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
</style>
