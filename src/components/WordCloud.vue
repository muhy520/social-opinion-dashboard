<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import 'echarts-wordcloud'

const props = defineProps({
  words: {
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

// 根据情感分数确定颜色
const getColorBySentiment = (score) => {
  if (score > 0.3) return '#67C23A'      // 正面 - 绿色
  if (score < -0.3) return '#F56C6C'     // 负面 - 红色
  return '#409EFF'                        // 中性 - 蓝色
}

const getOption = () => {
  const data = props.words.map(w => ({
    name: w.keyword,
    value: w.weight,
    textStyle: {
      color: getColorBySentiment(w.sentiment_score)
    }
  }))

  return {
    tooltip: {
      show: true,
      formatter: (item) => {
        return `<strong>${item.name}</strong><br/>频次: ${item.value}`
      }
    },
    series: [{
      type: 'wordCloud',
      shape: 'circle',
      left: 'center',
      top: 'center',
      width: '90%',
      height: '90%',
      sizeRange: [14, 60],
      rotationRange: [-45, 45],
      rotationStep: 15,
      gridSize: 8,
      drawOutOfBound: false,
      layoutAnimation: true,
      textStyle: {
        fontFamily: 'sans-serif',
        fontWeight: 'bold'
      },
      emphasis: {
        focus: 'self',
        textStyle: {
          fontSize: 24
        }
      },
      data
    }]
  }
}

const initChart = () => {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value)
  chartInstance.setOption(getOption())
  
  window.addEventListener('resize', handleResize)
}

const handleResize = () => {
  chartInstance?.resize()
}

watch(() => props.words, () => {
  if (chartInstance) {
    chartInstance.setOption(getOption(), true)
  }
}, { deep: true })

onMounted(() => {
  nextTick(initChart)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
})
</script>

<template>
  <div ref="chartRef" :style="{ width: '100%', height: height }"></div>
</template>
