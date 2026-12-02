<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick, computed } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  topics: {
    type: Array,
    required: true
  },
  height: {
    type: String,
    default: '400px'
  }
})

const chartRef = ref(null)
let chartInstance = null

// 趋势图标映射
const trendIcons = {
  rising: '↑',
  falling: '↓',
  stable: '→'
}

// 趋势颜色
const trendColors = {
  rising: '#67C23A',
  falling: '#F56C6C',
  stable: '#909399'
}

const option = computed(() => {
  const sorted = [...props.topics].sort((a, b) => a.hot_value - b.hot_value)
  
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params) => {
        const item = sorted[params[0].dataIndex]
        return `
          <div style="padding: 8px;">
            <div style="font-weight: 600; margin-bottom: 4px;">${item.topic_name}</div>
            <div>热度值: <strong style="color:#409EFF">${item.hot_value}</strong></div>
            <div>趋势: <span style="color:${trendColors[item.trend]}">${trendIcons[item.trend]}</span></div>
            <div>平台: ${item.platform}</div>
          </div>
        `
      }
    },
    grid: {
      left: '3%',
      right: '8%',
      bottom: '3%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: '#f0f0f0' } }
    },
    yAxis: {
      type: 'category',
      data: sorted.map(t => t.topic_name),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        formatter: (value) => {
          return value.length > 12 ? value.slice(0, 12) + '...' : value
        }
      }
    },
    series: [{
      type: 'bar',
      data: sorted.map(t => ({
        value: t.hot_value,
        itemStyle: {
          color: (params) => {
            const trend = sorted[params.dataIndex].trend
            return trendColors[trend] || '#409EFF'
          },
          borderRadius: [0, 4, 4, 0]
        }
      })),
      barWidth: 18,
      label: {
        show: true,
        position: 'right',
        formatter: (params) => sorted[params.dataIndex].hot_value
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowColor: 'rgba(0, 0, 0, 0.3)'
        }
      }
    }]
  }
})

const initChart = () => {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value)
  chartInstance.setOption(option.value)
  window.addEventListener('resize', handleResize)
}

const handleResize = () => chartInstance?.resize()

watch(() => props.topics, () => {
  if (chartInstance) {
    chartInstance.setOption(option.value, true)
  }
}, { deep: true })

onMounted(() => nextTick(initChart))
onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
})
</script>

<template>
  <div ref="chartRef" :style="{ width: '100%', height: height }"></div>
</template>
