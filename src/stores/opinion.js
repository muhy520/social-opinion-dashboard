/**
 * Pinia Store - 舆情数据状态管理
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../api'

export const useOpinionStore = defineStore('opinion', () => {
  // 概览数据
  const overview = ref({})
  const overviewLoading = ref(false)

  // 话题列表
  const topics = ref([])
  const topicsTotal = ref(0)
  const topicsLoading = ref(false)

  // 当前话题详情
  const currentTopic = ref(null)
  const topicDetailLoading = ref(false)

  // 情感趋势数据
  const sentimentTrends = ref([])
  const trendsLoading = ref(false)

  // 关键词云数据
  const keywords = ref([])
  const keywordsLoading = ref(false)

  // 平台统计数据
  const platformStats = ref([])
  const platformLoading = ref(false)

  // 获取概览数据
  async function fetchOverview() {
    overviewLoading.value = true
    try {
      const res = await api.getOverview()
      overview.value = res.data
    } catch (error) {
      console.error('获取概览数据失败:', error)
    } finally {
      overviewLoading.value = false
    }
  }

  // 获取话题列表
  async function fetchTopics(params = {}) {
    topicsLoading.value = true
    try {
      const res = await api.getTopics(params)
      topics.value = res.data
      topicsTotal.value = res.total
    } catch (error) {
      console.error('获取话题列表失败:', error)
    } finally {
      topicsLoading.value = false
    }
  }

  // 获取话题详情
  async function fetchTopicDetail(id) {
    topicDetailLoading.value = true
    try {
      const res = await api.getTopicDetail(id)
      currentTopic.value = res.data
    } catch (error) {
      console.error('获取话题详情失败:', error)
    } finally {
      topicDetailLoading.value = false
    }
  }

  // 获取情感趋势
  async function fetchSentimentTrends(params = {}) {
    trendsLoading.value = true
    try {
      const res = await api.getSentimentTrends(params)
      sentimentTrends.value = res.data
    } catch (error) {
      console.error('获取情感趋势失败:', error)
    } finally {
      trendsLoading.value = false
    }
  }

  // 获取关键词云
  async function fetchKeywords(params = {}) {
    keywordsLoading.value = true
    try {
      const res = await api.getKeywords(params)
      keywords.value = res.data
    } catch (error) {
      console.error('获取关键词失败:', error)
    } finally {
      keywordsLoading.value = false
    }
  }

  // 获取平台统计
  async function fetchPlatformStats() {
    platformLoading.value = true
    try {
      const res = await api.getPlatformStats()
      platformStats.value = res.data
    } catch (error) {
      console.error('获取平台统计失败:', error)
    } finally {
      platformLoading.value = false
    }
  }

  return {
    // state
    overview,
    overviewLoading,
    topics,
    topicsTotal,
    topicsLoading,
    currentTopic,
    topicDetailLoading,
    sentimentTrends,
    trendsLoading,
    keywords,
    keywordsLoading,
    platformStats,
    platformLoading,
    // actions
    fetchOverview,
    fetchTopics,
    fetchTopicDetail,
    fetchSentimentTrends,
    fetchKeywords,
    fetchPlatformStats
  }
})
