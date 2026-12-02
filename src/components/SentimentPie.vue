<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick, computed } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  data: {
    type: Object, // { positive, neutral, negative }
    required: true
  },
  height: {
    type: String,
    default: '280px'
  },
  donut: {
    type: Boolean,
    default: true
  }
})

const chartRef = ref(null)
let chartInstance = null

const option = computed(() => {
  const total = (props.data.positive || 0) + (props.data.neutral || 0) + (props.data.negative || 0)
  
  return {
    tooltip: {
      trigger: 'item',
      formatter: (params) => {
        const pct = total > 0 ? ((params.value / total) * 100).toFixed(1) : 0
        return `${params.name}: ${params.value} (${pct}%)`
      }
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      textStyle: { color: '#666' }
    },
    series: [{
      type: 'pie',
      radius: props.donut ? ['50%', '70%'] : '70%',
      center: ['35%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 6,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: {
        show: false,
        position: 'center'
      },
      emphasis: {
        label: {
          show: true,
          fontSize: 18,
          fontWeight: 'bold',
          formatter: (params) => {
            const pct = total > 0 ? ((params.value / total) * 100).toFixed(1) : 0
            return `{name|${params.name}}\n{pct|${pct}%}`
          },
          rich: {
            name: { fontSize: 14, color: '#666' },
            pct: { fontSize: 24, fontWeight: 'bold', color: '#333', padding: [5, 0] }
          }
        }
      },
      data: [
        { value: props.data.positive || 0, name: '正面', itemStyle: { color: '#67C23A' } },
        { value: props.data.neutral || 0, name: '中性', itemStyle: { color: '#909399' } },
        { value: props.data.negative || 0, name: '负面', itemStyle: { color: '#F56C6C' } }
      ]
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

watch(() => props.data, () => {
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
