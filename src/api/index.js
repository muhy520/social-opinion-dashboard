/**
 * API 请求封装
 * 基于 axios 统一处理请求/响应
 */
import axios from 'axios'
import { ElMessage } from 'element-plus'

// 创建 axios 实例
const service = axios.create({
  // 使用相对路径，经 Vite 代理转发到后端 3001 端口
  // 避免通过局域网 IP 访问页面时被浏览器私有网络访问(PNA)策略拦截
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    const res = response.data
    if (res.code !== 200) {
      ElMessage.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message || '请求失败'))
    }
    return res
  },
  error => {
    ElMessage.error(error.message || '网络错误')
    return Promise.reject(error)
  }
)

// API 接口定义
const api = {
  // 概览数据
  getOverview: () => service.get('/overview'),

  // 话题相关
  getTopics: (params) => service.get('/topics', { params }),
  getTopicDetail: (id) => service.get(`/topics/${id}`),

  // 情感趋势
  getSentimentTrends: (params) => service.get('/sentiment-trends', { params }),

  // 关键词
  getKeywords: (params) => service.get('/keywords', { params }),

  // 平台统计
  getPlatformStats: () => service.get('/platform-stats'),

  // 评论
  getComments: (params) => service.get('/comments', { params }),

  // 健康检查
  healthCheck: () => service.get('/health')
}

export default api
