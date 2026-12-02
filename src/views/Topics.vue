<script setup>
/**
 * 话题列表页面
 */
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useOpinionStore } from '../stores/opinion'
import { ElMessage } from 'element-plus'
import { Search, ArrowUp, ArrowDown, Minus, View } from '@element-plus/icons-vue'

const store = useOpinionStore()
const router = useRouter()

// 筛选条件
const filters = ref({
  platform: '',
  trend: '',
  keyword: '',
  page: 1,
  pageSize: 10
})

// 平台选项
const platformOptions = ['微博', '抖音', '知乎', '百度', '小红书', '微信']
const trendOptions = [
  { value: 'rising', label: '上升' },
  { value: 'falling', label: '下降' },
  { value: 'stable', label: '平稳' }
]

// 趋势图标
const trendIcon = (trend) => {
  const map = { rising: ArrowUp, falling: ArrowDown, stable: Minus }
  return map[trend] || Minus
}

const trendColor = (trend) => {
  const map = { rising: '#67C23A', falling: '#F56C6C', stable: '#909399' }
  return map[trend] || '#909399'
}

// 加载数据
const loadData = async () => {
  await store.fetchTopics(filters.value)
}

onMounted(loadData)

// 监听筛选变化
watch(filters, () => {
  filters.value.page = 1
  loadData()
}, { deep: true })

// 搜索
const search = () => {
  filters.value.page = 1
  loadData()
}

// 重置
const reset = () => {
  filters.value = { platform: '', trend: '', keyword: '', page: 1, pageSize: 10 }
  loadData()
}

// 分页
const handlePageChange = (page) => {
  filters.value.page = page
  loadData()
}

// 跳转详情
const goToDetail = (id) => {
  router.push(`/topics/${id}`)
}

// 情感占比
const sentimentPercent = (topic) => {
  const total = (topic.positive_count || 0) + (topic.neutral_count || 0) + (topic.negative_count || 0)
  if (total === 0) return { positive: 33, neutral: 34, negative: 33 }
  return {
    positive: ((topic.positive_count / total) * 100).toFixed(0),
    neutral: ((topic.neutral_count / total) * 100).toFixed(0),
    negative: ((topic.negative_count / total) * 100).toFixed(0)
  }
}
</script>

<template>
  <div class="topics-page">
    <!-- 筛选区域 -->
    <div class="filter-card">
      <el-form :inline="true" :model="filters" @submit.prevent="search">
        <el-form-item label="关键词">
          <el-input
            v-model="filters.keyword"
            placeholder="搜索话题名称"
            :prefix-icon="Search"
            clearable
            style="width: 220px;"
          />
        </el-form-item>
        <el-form-item label="来源平台">
          <el-select v-model="filters.platform" placeholder="全部平台" clearable style="width: 150px;">
            <el-option v-for="p in platformOptions" :key="p" :label="p" :value="p" />
          </el-select>
        </el-form-item>
        <el-form-item label="热度趋势">
          <el-select v-model="filters.trend" placeholder="全部趋势" clearable style="width: 120px;">
            <el-option v-for="t in trendOptions" :key="t.value" :label="t.label" :value="t.value" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search">搜索</el-button>
          <el-button @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 表格区域 -->
    <div class="dashboard-card">
      <div class="card-header">
        <div class="card-title">📋 话题列表 (共 {{ store.topicsTotal }} 条)</div>
      </div>

      <el-table 
        :data="store.topics" 
        v-loading="store.topicsLoading"
        stripe
        style="width: 100%;"
        :header-cell-style="{ background: '#fafafa', color: '#333', fontWeight: 600 }"
      >
        <el-table-column type="index" label="#" width="50" />
        <el-table-column prop="topic_name" label="话题名称" min-width="220">
          <template #default="{ row }">
            <el-link type="primary" @click="goToDetail(row.id)">{{ row.topic_name }}</el-link>
          </template>
        </el-table-column>
        <el-table-column prop="platform" label="来源平台" width="100">
          <template #default="{ row }">
            <el-tag size="small">{{ row.platform }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="hot_value" label="热度值" width="100" sortable>
          <template #default="{ row }">
            <span style="font-weight: 600; color: #409EFF;">{{ row.hot_value.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column label="趋势" width="80">
          <template #default="{ row }">
            <el-icon :size="18" :color="trendColor(row.trend)">
              <component :is="trendIcon(row.trend)" />
            </el-icon>
          </template>
        </el-table-column>
        <el-table-column prop="mention_count" label="提及量" width="100">
          <template #default="{ row }">
            {{ row.mention_count.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column label="情感占比" width="180">
          <template #default="{ row }">
            <div class="sentiment-bar">
              <div class="bar positive" :style="{ width: sentimentPercent(row).positive + '%' }" :title="'正面 ' + sentimentPercent(row).positive + '%'"></div>
              <div class="bar neutral" :style="{ width: sentimentPercent(row).neutral + '%' }" :title="'中性 ' + sentimentPercent(row).neutral + '%'"></div>
              <div class="bar negative" :style="{ width: sentimentPercent(row).negative + '%' }" :title="'负面 ' + sentimentPercent(row).negative + '%'"></div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link :icon="View" @click="goToDetail(row.id)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          background
          layout="prev, pager, next, total"
          :total="store.topicsTotal"
          :page-size="filters.pageSize"
          :current-page="filters.page"
          @current-change="handlePageChange"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.topics-page {
  min-height: 100%;
}

.filter-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px 20px;
  margin-bottom: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.sentiment-bar {
  height: 8px;
  border-radius: 4px;
  background: #e8e8e8;
  display: flex;
  overflow: hidden;
}
.sentiment-bar .bar {
  height: 100%;
  transition: width 0.3s;
}
.sentiment-bar .positive { background: #67C23A; }
.sentiment-bar .neutral { background: #909399; }
.sentiment-bar .negative { background: #F56C6C; }

.pagination-wrapper {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
