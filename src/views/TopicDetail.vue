<script setup>
/**
 * 话题详情页面
 */
import { onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOpinionStore } from '../stores/opinion'
import { ElMessage } from 'element-plus'
import TopicHotChart from '../components/TopicHotChart.vue'
import SentimentTrendChart from '../components/SentimentTrendChart.vue'
import SentimentPie from '../components/SentimentPie.vue'
import WordCloud from '../components/WordCloud.vue'
import { 
  ArrowLeft, ArrowUp, ArrowDown, Minus, ChatDotRound, Star, Warning
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const store = useOpinionStore()

const topicId = computed(() => route.params.id)

onMounted(async () => {
  await store.fetchTopicDetail(topicId.value)
})

const topic = computed(() => store.currentTopic)

// 趋势图标
const trendIcon = (trend) => {
  const map = { rising: ArrowUp, falling: ArrowDown, stable: Minus }
  return map[trend] || Minus
}

const trendColor = (trend) => {
  const map = { rising: '#67C23A', falling: '#F56C6C', stable: '#909399' }
  return map[trend] || '#909399'
}

// 情感数据
const sentimentData = computed(() => ({
  positive: topic.value?.positive_count || 0,
  neutral: topic.value?.neutral_count || 0,
  negative: topic.value?.negative_count || 0
}))

// 返回
const goBack = () => {
  router.push('/topics')
}

// 评论情感标签
const sentimentTag = (s) => {
  const map = {
    positive: { label: '正面', type: 'success' },
    neutral: { label: '中性', type: 'info' },
    negative: { label: '负面', type: 'danger' }
  }
  return map[s] || map.neutral
}
</script>

<template>
  <div class="topic-detail" v-if="topic">
    <!-- 头部信息 -->
    <div class="detail-header">
      <div class="header-top">
        <el-button :icon="ArrowLeft" text @click="goBack">返回列表</el-button>
      </div>
      <div class="header-main">
        <div class="topic-title">
          <h2>{{ topic.topic_name }}</h2>
          <el-tag size="large" :type="trendColor(topic.trend) === '#67C23A' ? 'success' : trendColor(topic.trend) === '#F56C6C' ? 'danger' : 'info'">
            <el-icon><component :is="trendIcon(topic.trend)" /></el-icon>
            {{ topic.trend === 'rising' ? '上升中' : topic.trend === 'falling' ? '下降中' : '趋于平稳' }}
          </el-tag>
        </div>
        <div class="topic-meta">
          <el-tag>{{ topic.platform }}</el-tag>
          <span class="meta-item">
            <el-icon><Star /></el-icon>
            热度: {{ topic.hot_value.toLocaleString() }}
          </span>
          <span class="meta-item">
            <el-icon><ChatDotRound /></el-icon>
            提及: {{ topic.mention_count.toLocaleString() }}
          </span>
        </div>
      </div>
    </div>

    <!-- 统计概览 -->
    <div class="stats-overview">
      <div class="stat-item positive">
        <div class="stat-num">{{ topic.positive_count?.toLocaleString() || 0 }}</div>
        <div class="stat-label">正面评论</div>
      </div>
      <div class="stat-item neutral">
        <div class="stat-num">{{ topic.neutral_count?.toLocaleString() || 0 }}</div>
        <div class="stat-label">中性评论</div>
      </div>
      <div class="stat-item negative">
        <div class="stat-num">{{ topic.negative_count?.toLocaleString() || 0 }}</div>
        <div class="stat-label">负面评论</div>
      </div>
    </div>

    <!-- 图表区域 -->
    <el-row :gutter="16">
      <el-col :xs="24" :md="10">
        <div class="dashboard-card">
          <div class="card-header">
            <div class="card-title">📊 情感分布</div>
          </div>
          <SentimentPie :data="sentimentData" height="300px" />
        </div>
      </el-col>
      <el-col :xs="24" :md="14">
        <div class="dashboard-card">
          <div class="card-header">
            <div class="card-title">☁️ 关键词云</div>
          </div>
          <WordCloud :words="topic.keywords || []" height="300px" />
        </div>
      </el-col>
    </el-row>

    <!-- 情感趋势 -->
    <div class="dashboard-card" style="margin-top: 16px;">
      <div class="card-header">
        <div class="card-title">📈 情感变化趋势</div>
      </div>
      <SentimentTrendChart :trends="topic.trends || []" height="300px" />
    </div>

    <!-- 评论列表 -->
    <div class="dashboard-card" style="margin-top: 16px;">
      <div class="card-header">
        <div class="card-title">💬 热门评论 (TOP20)</div>
      </div>
      <div class="comments-list">
        <div 
          v-for="(comment, idx) in topic.comments || []" 
          :key="comment.id || idx"
          class="comment-item"
        >
          <div class="comment-header">
            <span class="user-name">{{ comment.user_name }}</span>
            <el-tag 
              size="small" 
              :type="sentimentTag(comment.sentiment).type"
            >
              {{ sentimentTag(comment.sentiment).label }}
            </el-tag>
            <span class="comment-meta">
              <el-icon><Star /></el-icon>{{ comment.like_count }}
              <el-icon style="margin-left: 8px;"><ArrowUp /></el-icon>{{ comment.repost_count }}
            </span>
          </div>
          <div class="comment-content">{{ comment.content }}</div>
        </div>
        <el-empty v-if="!topic.comments?.length" description="暂无评论数据" />
      </div>
    </div>
  </div>

  <div v-else-if="store.topicDetailLoading" class="loading-wrap">
    <el-skeleton :rows="5" animated />
  </div>
</template>

<style scoped>
.topic-detail {
  min-height: 100%;
}

.detail-header {
  background: #fff;
  border-radius: 8px;
  padding: 16px 24px;
  margin-bottom: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.header-top {
  margin-bottom: 12px;
}

.header-main {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.topic-title {
  display: flex;
  align-items: center;
  gap: 16px;
}
.topic-title h2 {
  font-size: 22px;
  color: #1a1a1a;
  margin: 0;
}

.topic-meta {
  display: flex;
  align-items: center;
  gap: 16px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: #666;
}

/* 统计概览 */
.stats-overview {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.stat-item {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  border-top: 3px solid transparent;
}
.stat-item.positive { border-top-color: #67C23A; }
.stat-item.neutral { border-top-color: #909399; }
.stat-item.negative { border-top-color: #F56C6C; }

.stat-num {
  font-size: 32px;
  font-weight: 700;
  color: #333;
}
.stat-item.positive .stat-num { color: #67C23A; }
.stat-item.neutral .stat-num { color: #909399; }
.stat-item.negative .stat-num { color: #F56C6C; }

.stat-label {
  font-size: 13px;
  color: #999;
  margin-top: 4px;
}

/* 评论列表 */
.comments-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.comment-item {
  padding: 12px 16px;
  background: #fafafa;
  border-radius: 6px;
  border-left: 3px solid #409EFF;
}

.comment-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.user-name {
  font-weight: 600;
  color: #333;
}

.comment-meta {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #999;
}

.comment-content {
  font-size: 14px;
  color: #555;
  line-height: 1.6;
}

.loading-wrap {
  padding: 40px;
  background: #fff;
  border-radius: 8px;
}
</style>
