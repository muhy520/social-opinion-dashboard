<script setup>
/**
 * 平台对比页面
 */
import { onMounted, computed } from 'vue'
import { useOpinionStore } from '../stores/opinion'
import * as echarts from 'echarts'
import EChart from '../components/EChart.vue'

const store = useOpinionStore()

onMounted(async () => {
  await store.fetchPlatformStats()
})

const stats = computed(() => store.platformStats)

// 平台对比雷达图
const radarOption = computed(() => {
  const data = stats.value
  return {
    tooltip: {},
    legend: {
      data: data.map(d => d.platform),
      bottom: 0
    },
    radar: {
      indicator: [
        { name: '话题数', max: Math.max(...data.map(d => d.topic_count)) * 1.2 || 100 },
        { name: '评论数', max: Math.max(...data.map(d => d.comment_count)) * 1.2 || 10000 },
        { name: '热度总和', max: Math.max(...data.map(d => d.hot_sum)) * 1.2 || 15000 },
        { name: '影响力', max: 100 },
        { name: '活跃度', max: 100 }
      ],
      shape: 'polygon',
      splitNumber: 5
    },
    series: [{
      type: 'radar',
      data: data.map(d => ({
        name: d.platform,
        value: [
          d.topic_count,
          d.comment_count,
          d.hot_sum,
          Math.round((d.hot_sum / (data.reduce((a, b) => a + b.hot_sum, 0) || 1)) * 100),
          Math.round((d.comment_count / (data.reduce((a, b) => a + b.comment_count, 0) || 1)) * 100)
        ]
      }))
    }]
  }
})

// 热度分布图
const hotDistOption = computed(() => {
  const data = stats.value
  return {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { orient: 'vertical', right: '5%', top: 'center' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['40%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      emphasis: { label: { show: true, fontSize: 18, fontWeight: 'bold' } },
      data: data.map((d, idx) => ({
        name: d.platform,
        value: d.hot_sum,
        itemStyle: {
          color: ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399', '#9B59B6'][idx % 6]
        }
      }))
    }]
  }
})

// 综合指标柱图
const compareBarOption = computed(() => {
  const data = stats.value
  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: ['话题数', '评论数', '热度'] },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '40px', containLabel: true },
    xAxis: { type: 'category', data: data.map(d => d.platform) },
    yAxis: { type: 'value' },
    series: [
      { name: '话题数', type: 'bar', data: data.map(d => d.topic_count), itemStyle: { color: '#409EFF' } },
      { name: '评论数', type: 'bar', data: data.map(d => d.comment_count), itemStyle: { color: '#67C23A' } },
      { name: '热度', type: 'bar', data: data.map(d => d.hot_sum), itemStyle: { color: '#E6A23C' } }
    ]
  }
})
</script>

<template>
  <div class="platforms-page">
    <!-- 概览卡片 -->
    <el-row :gutter="16" style="margin-bottom: 16px;">
      <el-col :xs="12" :sm="6" v-for="s in stats" :key="s.platform">
        <div class="platform-card">
          <div class="platform-name">{{ s.platform }}</div>
          <div class="platform-stats">
            <div class="stat">
              <span class="label">话题</span>
              <span class="value">{{ s.topic_count }}</span>
            </div>
            <div class="stat">
              <span class="label">评论</span>
              <span class="value">{{ s.comment_count.toLocaleString() }}</span>
            </div>
            <div class="stat highlight">
              <span class="label">热度</span>
              <span class="value">{{ s.hot_sum.toLocaleString() }}</span>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="16">
      <el-col :xs="24" :md="12">
        <div class="dashboard-card">
          <div class="card-header">
            <div class="card-title">🔍 平台多维对比</div>
          </div>
          <EChart :option="radarOption" height="350px" />
        </div>
      </el-col>
      <el-col :xs="24" :md="12">
        <div class="dashboard-card">
          <div class="card-header">
            <div class="card-title">📊 热度分布占比</div>
          </div>
          <EChart :option="hotDistOption" height="350px" />
        </div>
      </el-col>
    </el-row>

    <div class="dashboard-card" style="margin-top: 16px;">
      <div class="card-header">
        <div class="card-title">📈 平台综合指标对比</div>
      </div>
      <EChart :option="compareBarOption" height="320px" />
    </div>

    <!-- 数据表格 -->
    <div class="dashboard-card" style="margin-top: 16px;">
      <div class="card-header">
        <div class="card-title">📋 平台详细数据</div>
      </div>
      <el-table :data="stats" stripe>
        <el-table-column prop="platform" label="平台" width="120">
          <template #default="{ row }">
            <el-tag size="large">{{ row.platform }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="topic_count" label="话题数量" sortable />
        <el-table-column prop="comment_count" label="评论数量" sortable>
          <template #default="{ row }">{{ row.comment_count.toLocaleString() }}</template>
        </el-table-column>
        <el-table-column prop="hot_sum" label="热度总和" sortable>
          <template #default="{ row }">
            <span style="font-weight: 600; color: #E6A23C;">{{ row.hot_sum.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column label="占比">
          <template #default="{ row }">
            <el-progress 
              :percentage="Math.round(row.hot_sum / (stats.reduce((a, b) => a + b.hot_sum, 0) || 1) * 100)"
              :stroke-width="14"
            />
          </template>
        </el-table-column>
        <el-table-column prop="stat_date" label="统计日期" />
      </el-table>
    </div>
  </div>
</template>

<style scoped>
.platforms-page {
  min-height: 100%;
}

.platform-card {
  background: #fff;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: all 0.3s;
}
.platform-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
}

.platform-name {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f0f0f0;
}

.platform-stats {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.platform-stats .stat {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}

.platform-stats .label {
  color: #999;
}

.platform-stats .value {
  font-weight: 600;
  color: #333;
}

.platform-stats .highlight .value {
  color: #E6A23C;
  font-size: 18px;
}
</style>
