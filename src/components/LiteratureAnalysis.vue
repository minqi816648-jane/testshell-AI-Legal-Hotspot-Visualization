<template>
  <div class="literature-analysis">
    <div class="overview-section">
      <div class="overview-title">概览统计</div>
      <div class="overview-stats">
        <div class="stat-item">
          <div class="stat-value">{{ paperCount.toLocaleString() }}</div>
          <div class="stat-label">研究论文总数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ newsCount.toLocaleString() }}</div>
          <div class="stat-label">资讯总数</div>
        </div>
      </div>
    </div>

    <div class="main-content">
      <div class="row">
        <div class="col-8">
          <div class="chart-card">
            <div class="chart-title">词云图</div>
            <div ref="wordCloudRef" class="chart-container"></div>
          </div>
        </div>
        <div class="col-4">
          <div class="chart-card">
            <div class="chart-title">主题分布</div>
            <div ref="topicPieRef" class="chart-container"></div>
          </div>
          <div class="chart-card">
            <div class="chart-title">学科分布</div>
            <div ref="disciplinePieRef" class="chart-container"></div>
          </div>
        </div>
      </div>

      <div class="row">
        <div class="col-6">
          <div class="chart-card">
            <div class="chart-title">时序分析 - 历年文献发表数量</div>
            <div ref="timelineChartRef" class="chart-container"></div>
          </div>
        </div>
        <div class="col-6">
          <div class="chart-card">
            <div class="chart-title">贡献度分析 - Top10机构发文量</div>
            <div ref="contributionChartRef" class="chart-container"></div>
          </div>
        </div>
      </div>

      <div class="row">
        <div class="col-8">
          <div class="chart-card map-card">
            <div class="chart-title">
              地理空间分析 - 中国各省份文献产出分布
              <div class="map-controls">
                <button 
                  v-if="currentMapLevel > 0" 
                  class="control-btn" 
                  @click="handleBackToProvince"
                >
                  ← 返回上一级
                </button>
                <span class="current-level">
                  当前: {{ mapLevelNames[currentMapLevel] }}
                </span>
              </div>
            </div>
            <div ref="mapChartRef" class="chart-container map-container"></div>
          </div>
        </div>
        <div class="col-4">
          <div class="chart-card ring-card">
            <div class="chart-title">来源分布</div>
            <div ref="sourceChartRef" class="chart-container"></div>
          </div>
          <div class="chart-card ring-card">
            <div class="chart-title">类型分布</div>
            <div ref="typeChartRef" class="chart-container"></div>
          </div>
          <div class="chart-card ring-card">
            <div class="chart-title">渠道分布</div>
            <div ref="channelChartRef" class="chart-container"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import 'echarts-wordcloud'
import chinaGeoJson from '../assets/echarts_map/json/china.json'

const provinceGeoJsonMap = {}

const paperCount = ref(125847)
const newsCount = ref(38926)

const wordCloudRef = ref(null)
const topicPieRef = ref(null)
const disciplinePieRef = ref(null)
const timelineChartRef = ref(null)
const contributionChartRef = ref(null)
const mapChartRef = ref(null)
const sourceChartRef = ref(null)
const typeChartRef = ref(null)
const channelChartRef = ref(null)

let wordCloudChart = null
let topicPieChart = null
let disciplinePieChart = null
let timelineChart = null
let contributionChart = null
let mapChart = null
let sourceChart = null
let typeChart = null
let channelChart = null

const currentMapLevel = ref(0)
const mapLevelNames = ['全国', '省份', '区县']
const currentProvince = ref('')

const wordCloudData = [
  { name: '人工智能', value: 1200 },
  { name: '机器学习', value: 980 },
  { name: '深度学习', value: 850 },
  { name: '大数据', value: 720 },
  { name: '神经网络', value: 650 },
  { name: '自然语言处理', value: 580 },
  { name: '计算机视觉', value: 520 },
  { name: '数据挖掘', value: 460 },
  { name: '云计算', value: 420 },
  { name: '物联网', value: 380 },
  { name: '区块链', value: 350 },
  { name: '边缘计算', value: 320 },
  { name: '知识图谱', value: 280 },
  { name: '强化学习', value: 250 },
  { name: '推荐系统', value: 220 },
  { name: '图像识别', value: 190 },
  { name: '语音识别', value: 160 },
  { name: '情感分析', value: 140 },
  { name: '数据可视化', value: 120 },
  { name: '隐私保护', value: 100 }
]

const topicData = [
  { name: '人工智能', value: 35 },
  { name: '数据科学', value: 25 },
  { name: '计算机网络', value: 20 },
  { name: '软件工程', value: 15 },
  { name: '其他', value: 5 }
]

const disciplineData = [
  { name: '计算机科学', value: 40 },
  { name: '信息工程', value: 25 },
  { name: '统计学', value: 15 },
  { name: '数学', value: 12 },
  { name: '其他学科', value: 8 }
]

const timelineData = {
  years: ['2018', '2019', '2020', '2021', '2022', '2023', '2024'],
  counts: [12500, 15800, 19200, 23500, 28300, 32100, 36500]
}

const contributionData = [
  { name: '清华大学', value: 8520 },
  { name: '北京大学', value: 7850 },
  { name: '浙江大学', value: 6780 },
  { name: '上海交通大学', value: 6230 },
  { name: '复旦大学', value: 5680 },
  { name: '南京大学', value: 5120 },
  { name: '中国科学技术大学', value: 4890 },
  { name: '哈尔滨工业大学', value: 4560 },
  { name: '中山大学', value: 4230 },
  { name: '武汉大学', value: 3980 }
]

const mapData = [
  { name: '浙江', value: 15 },
  { name: '北京', value: 12 },
  { name: '上海', value: 11 },
  { name: '江苏', value: 10 },
  { name: '广东', value: 9 },
  { name: '四川', value: 8 },
  { name: '湖北', value: 7 },
  { name: '陕西', value: 7 },
  { name: '山东', value: 6 },
  { name: '辽宁', value: 6 },
  { name: '天津', value: 5 },
  { name: '重庆', value: 5 },
  { name: '黑龙江', value: 5 },
  { name: '河南', value: 4 },
  { name: '广西', value: 4 },
  { name: '山西', value: 3 }
]

const provinceCoordMap = {
  '北京': [116.46, 39.92],
  '天津': [117.2, 39.13],
  '河北': [114.48, 38.03],
  '山西': [112.53, 37.87],
  '内蒙古': [111.65, 40.82],
  '辽宁': [123.38, 41.8],
  '吉林': [125.35, 43.88],
  '黑龙江': [126.63, 45.75],
  '上海': [121.48, 31.22],
  '江苏': [118.78, 32.04],
  '浙江': [120.19, 30.26],
  '安徽': [117.27, 31.86],
  '福建': [119.3, 26.08],
  '江西': [115.89, 28.68],
  '山东': [117, 36.65],
  '河南': [113.65, 34.76],
  '湖北': [114.29, 30.52],
  '湖南': [112.94, 28.23],
  '广东': [113.23, 23.16],
  '广西': [108.33, 22.84],
  '海南': [110.35, 20.02],
  '重庆': [106.54, 29.59],
  '四川': [104.06, 30.67],
  '贵州': [106.71, 26.57],
  '云南': [102.73, 25.04],
  '西藏': [91.11, 29.97],
  '陕西': [108.95, 34.27],
  '甘肃': [103.82, 36.07],
  '青海': [101.74, 36.56],
  '宁夏': [106.27, 38.47],
  '新疆': [87.68, 43.77],
  '台湾': [121.5, 25.05],
  '香港': [114.17, 22.28],
  '澳门': [113.54, 22.19]
}

const sourceData = [
  { value: 45, name: 'SCI期刊' },
  { value: 30, name: '核心期刊' },
  { value: 15, name: '会议论文' },
  { value: 10, name: '其他来源' }
]

const typeData = [
  { value: 40, name: '研究论文' },
  { value: 25, name: '综述' },
  { value: 20, name: '技术报告' },
  { value: 15, name: '学位论文' }
]

const channelData = [
  { value: 55, name: 'Web of Science' },
  { value: 25, name: 'CNKI' },
  { value: 12, name: 'IEEE Xplore' },
  { value: 8, name: '其他渠道' }
]

const provinceIdMap = {
  '北京': '11', '天津': '12', '河北': '13', '山西': '14', '内蒙古': '15',
  '辽宁': '21', '吉林': '22', '黑龙江': '23', '上海': '31', '江苏': '32',
  '浙江': '33', '安徽': '34', '福建': '35', '江西': '36', '山东': '37',
  '河南': '41', '湖北': '42', '湖南': '43', '广东': '44', '广西': '45',
  '海南': '46', '重庆': '50', '四川': '51', '贵州': '52', '云南': '53',
  '西藏': '54', '陕西': '61', '甘肃': '62', '青海': '63', '宁夏': '64',
  '新疆': '65', '台湾': '71', '香港': '81', '澳门': '82'
}

const provincePinyinMap = {
  '11': 'beijing', '12': 'tianjin', '13': 'hebei', '14': 'shanxi', '15': 'neimenggu',
  '21': 'liaoning', '22': 'jilin', '23': 'heilongjiang', '31': 'shanghai', '32': 'jiangsu',
  '33': 'zhejiang', '34': 'anhui', '35': 'fujian', '36': 'jiangxi', '37': 'shandong',
  '41': 'henan', '42': 'hubei', '43': 'hunan', '44': 'guangdong', '45': 'guangxi',
  '46': 'hainan', '50': 'chongqing', '51': 'sichuan', '52': 'guizhou', '53': 'yunnan',
  '54': 'xizang', '61': 'shanxi1', '62': 'gansu', '63': 'qinghai', '64': 'ningxia',
  '65': 'xinjiang', '71': 'taiwan', '81': 'xianggang', '82': 'aomen'
}

const initWordCloud = () => {
  wordCloudChart = echarts.init(wordCloudRef.value)
  const colorPalette = [
    '#00d6ff', '#0066ff', '#00ffff', '#67e8f9', 
    '#0891b2', '#0284c7', '#0ea5e9', '#38bdf8',
    '#7dd3fc', '#bae6fd', '#f0f9ff', '#e0f2fe',
    '#0c4a6e', '#0369a1', '#38bdf8', '#ffffff'
  ]
  const option = {
    tooltip: {
      show: true,
      backgroundColor: 'rgba(0, 26, 102, 0.95)',
      borderColor: '#00d6ff',
      borderWidth: 1,
      padding: [12, 16],
      textStyle: {
        color: '#e8f4ff',
        fontSize: 14,
        fontWeight: 'bold'
      },
      formatter: params => {
        return `<div style="text-align: center;">
          <div style="font-size: 16px; margin-bottom: 6px; color: #e8f4ff;">${params.name}</div>
          <div style="font-size: 18px; color: #00d6ff; font-weight: bold;">${params.value} 篇</div>
        </div>`
      }
    },
    series: [{
      type: 'wordCloud',
      gridSize: 12,
      sizeRange: [14, 70],
      rotationRange: [-45, 45],
      rotationStep: 15,
      shape: 'circle',
      drawOutOfBound: false,
      textStyle: {
        fontFamily: 'Microsoft YaHei, sans-serif',
        fontWeight: 'bold',
        color: function () {
          const color = colorPalette[Math.floor(Math.random() * colorPalette.length)]
          return color
        }
      },
      emphasis: {
        focus: 'self',
        textStyle: {
          shadowBlur: 20,
          shadowColor: 'rgba(0, 214, 255, 0.8)',
          fontWeight: 'bold',
          fontSize: '1.2em'
        }
      },
      data: wordCloudData,
      animationDuration: 2000,
      animationEasing: 'elasticOut'
    }]
  }
  wordCloudChart.setOption(option)
}

const initPieChart = (dom, data, title) => {
  const chart = echarts.init(dom)
  const colorPalette = [
    new echarts.graphic.LinearGradient(0, 0, 1, 1, [
      { offset: 0, color: '#00d6ff' },
      { offset: 0.5, color: '#0099ff' },
      { offset: 1, color: '#0066cc' }
    ]),
    new echarts.graphic.LinearGradient(0, 0, 1, 1, [
      { offset: 0, color: '#67e8f9' },
      { offset: 0.5, color: '#22d3ee' },
      { offset: 1, color: '#06b6d4' }
    ]),
    new echarts.graphic.LinearGradient(0, 0, 1, 1, [
      { offset: 0, color: '#a5f3fc' },
      { offset: 0.5, color: '#67e8f9' },
      { offset: 1, color: '#22d3ee' }
    ]),
    new echarts.graphic.LinearGradient(0, 0, 1, 1, [
      { offset: 0, color: '#38bdf8' },
      { offset: 0.5, color: '#0ea5e9' },
      { offset: 1, color: '#0284c7' }
    ]),
    new echarts.graphic.LinearGradient(0, 0, 1, 1, [
      { offset: 0, color: '#7dd3fc' },
      { offset: 0.5, color: '#38bdf8' },
      { offset: 1, color: '#0ea5e9' }
    ]),
    new echarts.graphic.LinearGradient(0, 0, 1, 1, [
      { offset: 0, color: '#00ffff' },
      { offset: 0.5, color: '#00d4ff' },
      { offset: 1, color: '#00a8cc' }
    ])
  ]
  const option = {
    backgroundColor: 'transparent',
    title: {
      text: title,
      left: 'center',
      textStyle: { 
        fontSize: 14, 
        color: '#e8f4ff',
        fontWeight: 'bold',
        margin: 10,
        textShadowColor: 'rgba(0, 214, 255, 0.5)',
        textShadowBlur: 4
      }
    },
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(0, 26, 102, 0.95)',
      borderColor: '#00d6ff',
      borderWidth: 1,
      padding: [12, 16],
      textStyle: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: 'bold'
      },
      formatter: params => {
        return `<div style="font-size: 14px; margin-bottom: 6px; color: #ffffff;">${params.name}</div>
                <div style="font-size: 18px; color: #00d6ff; font-weight: bold; text-shadow: 0 0 10px rgba(0, 214, 255, 0.8);">${params.value}% (${params.data.value})</div>`
      },
      extraCssText: 'box-shadow: 0 0 20px rgba(0, 214, 255, 0.3); border-radius: 8px;'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'center',
      icon: 'circle',
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 12,
      data: data.map(item => item.name),
      textStyle: {
        color: '#e8f4ff',
        fontSize: 12,
        fontWeight: '500',
        textShadowColor: 'rgba(0, 214, 255, 0.5)',
        textShadowBlur: 4
      },
      pageTextStyle: {
        color: '#00d6ff'
      }
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '72%'],
        center: ['55%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          shadowColor: 'rgba(0, 214, 255, 0.4)',
          shadowBlur: 20,
          shadowOffsetX: 0,
          shadowOffsetY: 0
        },
        label: {
          show: false,
          position: 'center',
          fontSize: 16,
          fontWeight: 'bold',
          color: '#ffffff',
          textShadowColor: 'rgba(0, 214, 255, 0.9)',
          textShadowBlur: 10,
          formatter: '{b}\n{c}%'
        },
        emphasis: {
          scale: 1.12,
          itemStyle: {
            shadowColor: 'rgba(0, 214, 255, 0.8)',
            shadowBlur: 30,
            shadowOffsetX: 0,
            shadowOffsetY: 0
          },
          label: {
            show: true,
            fontSize: 18,
            fontWeight: 'bold',
            color: '#ffffff',
            textShadowColor: 'rgba(0, 214, 255, 0.9)',
            textShadowBlur: 15
          }
        },
        labelLine: {
          show: false
        },
        data: data.map((item, index) => ({
          ...item,
          itemStyle: {
            color: colorPalette[index % colorPalette.length]
          },
          emphasis: {
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 1, 1, [
                { offset: 0, color: '#ffffff' },
                { offset: 0.3, color: colorPalette[index % colorPalette.length]?.colorStops?.[0]?.color || '#00d6ff' },
                { offset: 1, color: colorPalette[index % colorPalette.length]?.colorStops?.[2]?.color || '#0066cc' }
              ])
            }
          }
        })),
        animationDuration: 2000,
        animationEasing: 'elasticOut',
        animationDelay: idx => idx * 100
      },
      {
        type: 'pie',
        radius: ['35%', '38%'],
        center: ['55%', '50%'],
        itemStyle: {
          color: 'rgba(0, 26, 102, 0.8)',
          borderColor: 'rgba(0, 214, 255, 0.3)',
          borderWidth: 2
        },
        label: {
          show: false
        },
        labelLine: {
          show: false
        },
        data: [{ value: 100 }],
        animationDuration: 1500,
        animationEasing: 'cubicOut'
      }
    ]
  }
  chart.setOption(option)
  return chart
}

const initTimelineChart = () => {
  timelineChart = echarts.init(timelineChartRef.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(0, 26, 102, 0.95)',
      borderColor: '#3b82f6',
      borderWidth: 2,
      padding: [12, 16],
      textStyle: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold'
      },
      axisPointer: {
        type: 'line',
        lineStyle: {
          color: '#3b82f6',
          width: 2,
          type: 'dashed'
        }
      },
      formatter: params => {
        const data = params[0]
        return `<div style="font-weight: bold; font-size: 16px; margin-bottom: 8px;">${data.axisValue}年</div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: #3b82f6;"></span>
                  <span>文献数量：</span>
                  <span style="font-weight: bold; color: #00d6ff;">${data.value.toLocaleString()} 篇</span>
                </div>`
      }
    },
    grid: {
      left: '5%',
      right: '5%',
      bottom: '10%',
      top: '12%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: timelineData.years,
      axisLine: {
        lineStyle: {
          color: '#3b82f6',
          width: 2
        }
      },
      axisLabel: {
        color: '#e8f4ff',
        fontSize: 12,
        fontWeight: 'bold',
        margin: 10,
        textShadowColor: 'rgba(0, 214, 255, 0.5)',
        textShadowBlur: 4
      },
      axisTick: {
        show: false
      }
    },
    yAxis: {
      type: 'value',
      name: '文献数量',
      nameTextStyle: {
        color: '#e8f4ff',
        fontSize: 12,
        fontWeight: 'bold',
        padding: [0, 0, 10, 0],
        textShadowColor: 'rgba(0, 214, 255, 0.5)',
        textShadowBlur: 4
      },
      axisLine: {
        show: true,
        lineStyle: {
          color: '#3b82f6',
          width: 2
        }
      },
      axisLabel: {
        formatter: '{value}',
        color: '#e8f4ff',
        fontSize: 12,
        margin: 10,
        textShadowColor: 'rgba(0, 214, 255, 0.5)',
        textShadowBlur: 4
      },
      splitLine: {
        lineStyle: {
          type: 'dashed',
          color: '#e0e7ff'
        }
      }
    },
    series: [{
      name: '文献数量',
      type: 'line',
      smooth: 0.6,
      symbol: 'circle',
      symbolSize: 10,
      data: timelineData.counts,
      lineStyle: {
        width: 4,
        color: '#3b82f6',
        shadowColor: 'rgba(59, 130, 246, 0.5)',
        shadowBlur: 10
      },
      itemStyle: {
        color: '#3b82f6',
        borderColor: '#fff',
        borderWidth: 3,
        shadowColor: 'rgba(59, 130, 246, 0.8)',
        shadowBlur: 15
      },
      emphasis: {
        scale: 1.5,
        itemStyle: {
          color: '#60a5fa',
          borderColor: '#fff',
          borderWidth: 4
        }
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(59, 130, 246, 0.6)' },
          { offset: 0.5, color: 'rgba(59, 130, 246, 0.3)' },
          { offset: 1, color: 'rgba(59, 130, 246, 0.05)' }
        ])
      },
      animationDuration: 2000,
      animationEasing: 'cubicOut'
    }]
  }
  timelineChart.setOption(option)
}

const initContributionChart = () => {
  contributionChart = echarts.init(contributionChartRef.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(0, 26, 102, 0.95)',
      borderColor: '#3b82f6',
      borderWidth: 2,
      padding: [12, 16],
      textStyle: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold'
      },
      axisPointer: {
        type: 'shadow',
        shadowStyle: {
          color: 'rgba(59, 130, 246, 0.2)'
        }
      },
      formatter: params => {
        const data = params[0]
        return `<div style="font-weight: bold; font-size: 16px; margin-bottom: 8px;">${data.name}</div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span style="display: inline-block; width: 10px; height: 10px; border-radius: 2px; background: #10b981;"></span>
                  <span>发文量：</span>
                  <span style="font-weight: bold; color: #10b981;">${data.value.toLocaleString()} 篇</span>
                </div>`
      }
    },
    grid: {
      left: '5%',
      right: '5%',
      bottom: '15%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: contributionData.map(item => item.name),
      axisLine: {
        lineStyle: {
          color: '#3b82f6',
          width: 2
        }
      },
      axisLabel: {
        interval: 0,
        rotate: 35,
        fontSize: 10,
        color: '#e8f4ff',
        fontWeight: 'bold',
        margin: 12,
        textShadowColor: 'rgba(0, 214, 255, 0.5)',
        textShadowBlur: 4
      },
      axisTick: {
        show: false
      }
    },
    yAxis: {
      type: 'value',
      name: '论文数量',
      nameTextStyle: {
        color: '#e8f4ff',
        fontSize: 12,
        fontWeight: 'bold',
        padding: [0, 0, 10, 0],
        textShadowColor: 'rgba(0, 214, 255, 0.5)',
        textShadowBlur: 4
      },
      axisLine: {
        show: true,
        lineStyle: {
          color: '#3b82f6',
          width: 2
        }
      },
      axisLabel: {
        color: '#e8f4ff',
        fontSize: 12,
        margin: 10,
        textShadowColor: 'rgba(0, 214, 255, 0.5)',
        textShadowBlur: 4
      },
      splitLine: {
        lineStyle: {
          type: 'dashed',
          color: '#e0e7ff'
        }
      }
    },
    series: [{
      name: '论文数',
      type: 'bar',
      data: contributionData.map(item => item.value),
      barWidth: '45%',
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#10b981' },
          { offset: 0.5, color: '#14b8a6' },
          { offset: 1, color: '#34d399' }
        ]),
        borderRadius: [6, 6, 0, 0],
        shadowColor: 'rgba(16, 185, 129, 0.4)',
        shadowBlur: 8,
        shadowOffsetX: 0,
        shadowOffsetY: 4
      },
      emphasis: {
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#34d399' },
            { offset: 0.5, color: '#10b981' },
            { offset: 1, color: '#059669' }
          ]),
          shadowColor: 'rgba(16, 185, 129, 0.6)',
          shadowBlur: 15,
          shadowOffsetX: 0,
          shadowOffsetY: 6
        }
      },
      animationDuration: 2000,
      animationEasing: 'elasticOut'
    }]
  }
  contributionChart.setOption(option)
}

const generateCountyData = (provinceId) => {
  const countyCounts = {
    '11': [
      { name: '东城区', value: 3 },
      { name: '西城区', value: 4 },
      { name: '朝阳区', value: 8 },
      { name: '海淀区', value: 12 },
      { name: '丰台区', value: 2 },
      { name: '石景山区', value: 1 },
      { name: '通州区', value: 2 },
      { name: '顺义区', value: 1 },
      { name: '昌平区', value: 3 },
      { name: '大兴区', value: 2 },
      { name: '房山区', value: 1 },
      { name: '门头沟区', value: 1 },
      { name: '怀柔区', value: 1 },
      { name: '平谷区', value: 1 },
      { name: '密云区', value: 1 },
      { name: '延庆区', value: 1 }
    ],
    '31': [
      { name: '黄浦区', value: 5 },
      { name: '徐汇区', value: 6 },
      { name: '长宁区', value: 4 },
      { name: '静安区', value: 5 },
      { name: '普陀区', value: 3 },
      { name: '虹口区', value: 3 },
      { name: '杨浦区', value: 6 },
      { name: '闵行区', value: 4 },
      { name: '宝山区', value: 2 },
      { name: '浦东新区', value: 15 },
      { name: '嘉定区', value: 3 },
      { name: '金山区', value: 1 },
      { name: '松江区', value: 2 },
      { name: '青浦区', value: 2 },
      { name: '奉贤区', value: 1 },
      { name: '崇明区', value: 1 }
    ],
    '32': [
      { name: '南京市', value: 10 },
      { name: '苏州市', value: 12 },
      { name: '无锡市', value: 6 },
      { name: '常州市', value: 4 },
      { name: '镇江市', value: 3 },
      { name: '扬州市', value: 3 },
      { name: '泰州市', value: 2 },
      { name: '南通市', value: 5 },
      { name: '盐城市', value: 2 },
      { name: '淮安市', value: 2 },
      { name: '宿迁市', value: 1 },
      { name: '连云港市', value: 2 },
      { name: '徐州市', value: 3 },
      { name: '常州市', value: 4 }
    ],
    '33': [
      { name: '杭州市', value: 15 },
      { name: '宁波市', value: 8 },
      { name: '温州市', value: 4 },
      { name: '嘉兴市', value: 4 },
      { name: '湖州市', value: 2 },
      { name: '绍兴市', value: 5 },
      { name: '金华市', value: 3 },
      { name: '衢州市', value: 1 },
      { name: '舟山市', value: 1 },
      { name: '台州市', value: 3 },
      { name: '丽水市', value: 1 }
    ],
    '44': [
      { name: '广州市', value: 12 },
      { name: '深圳市', value: 15 },
      { name: '珠海市', value: 4 },
      { name: '汕头市', value: 2 },
      { name: '佛山市', value: 5 },
      { name: '韶关市', value: 1 },
      { name: '湛江市', value: 2 },
      { name: '肇庆市', value: 2 },
      { name: '江门市', value: 3 },
      { name: '茂名市', value: 2 },
      { name: '惠州市', value: 4 },
      { name: '梅州市', value: 1 },
      { name: '汕尾市', value: 1 },
      { name: '河源市', value: 1 },
      { name: '阳江市', value: 1 },
      { name: '清远市', value: 2 },
      { name: '东莞市', value: 6 },
      { name: '中山市', value: 3 },
      { name: '潮州市', value: 1 },
      { name: '揭阳市', value: 1 },
      { name: '云浮市', value: 1 }
    ],
    '37': [
      { name: '济南市', value: 8 },
      { name: '青岛市', value: 7 },
      { name: '淄博市', value: 3 },
      { name: '枣庄市', value: 1 },
      { name: '东营市', value: 2 },
      { name: '烟台市', value: 4 },
      { name: '潍坊市', value: 5 },
      { name: '济宁市', value: 3 },
      { name: '泰安市', value: 2 },
      { name: '威海市', value: 2 },
      { name: '日照市', value: 2 },
      { name: '莱芜市', value: 1 },
      { name: '临沂市', value: 3 },
      { name: '德州市', value: 2 },
      { name: '聊城市', value: 2 },
      { name: '滨州市', value: 2 },
      { name: '菏泽市', value: 1 }
    ],
    '41': [
      { name: '郑州市', value: 9 },
      { name: '开封市', value: 2 },
      { name: '洛阳市', value: 4 },
      { name: '平顶山市', value: 2 },
      { name: '安阳市', value: 2 },
      { name: '鹤壁市', value: 1 },
      { name: '新乡市', value: 3 },
      { name: '焦作市', value: 2 },
      { name: '濮阳市', value: 1 },
      { name: '许昌市', value: 2 },
      { name: '漯河市', value: 1 },
      { name: '三门峡市', value: 1 },
      { name: '南阳市', value: 3 },
      { name: '商丘市', value: 2 },
      { name: '信阳市', value: 2 },
      { name: '周口市', value: 2 },
      { name: '驻马店市', value: 2 }
    ],
    '42': [
      { name: '武汉市', value: 11 },
      { name: '黄石市', value: 2 },
      { name: '十堰市', value: 1 },
      { name: '宜昌市', value: 3 },
      { name: '襄阳市', value: 4 },
      { name: '鄂州市', value: 1 },
      { name: '荆门市', value: 2 },
      { name: '孝感市', value: 2 },
      { name: '荆州市', value: 2 },
      { name: '黄冈市', value: 2 },
      { name: '咸宁市', value: 1 },
      { name: '随州市', value: 1 },
      { name: '恩施州', value: 1 }
    ],
    '51': [
      { name: '成都市', value: 12 },
      { name: '自贡市', value: 2 },
      { name: '攀枝花市', value: 1 },
      { name: '泸州市', value: 2 },
      { name: '德阳市', value: 3 },
      { name: '绵阳市', value: 4 },
      { name: '广元市', value: 1 },
      { name: '遂宁市', value: 2 },
      { name: '内江市', value: 2 },
      { name: '乐山市', value: 2 },
      { name: '南充市', value: 3 },
      { name: '眉山市', value: 2 },
      { name: '宜宾市', value: 2 },
      { name: '广安市', value: 2 },
      { name: '达州市', value: 2 },
      { name: '雅安市', value: 1 },
      { name: '巴中市', value: 1 },
      { name: '资阳市', value: 2 }
    ],
    '61': [
      { name: '西安市', value: 10 },
      { name: '铜川市', value: 1 },
      { name: '宝鸡市', value: 3 },
      { name: '咸阳市', value: 4 },
      { name: '渭南市', value: 2 },
      { name: '延安市', value: 1 },
      { name: '汉中市', value: 2 },
      { name: '榆林市', value: 1 },
      { name: '安康市', value: 1 },
      { name: '商洛市', value: 1 }
    ],
    '21': [
      { name: '沈阳市', value: 7 },
      { name: '大连市', value: 6 },
      { name: '鞍山市', value: 2 },
      { name: '抚顺市', value: 1 },
      { name: '本溪市', value: 1 },
      { name: '丹东市', value: 2 },
      { name: '锦州市', value: 2 },
      { name: '营口市', value: 2 },
      { name: '阜新市', value: 1 },
      { name: '辽阳市', value: 2 },
      { name: '盘锦市', value: 1 },
      { name: '铁岭市', value: 1 },
      { name: '朝阳市', value: 1 },
      { name: '葫芦岛市', value: 1 }
    ],
    '50': [
      { name: '万州区', value: 2 },
      { name: '涪陵区', value: 1 },
      { name: '渝中区', value: 4 },
      { name: '大渡口区', value: 1 },
      { name: '江北区', value: 3 },
      { name: '沙坪坝区', value: 5 },
      { name: '九龙坡区', value: 4 },
      { name: '南岸区', value: 3 },
      { name: '北碚区', value: 2 },
      { name: '綦江区', value: 1 },
      { name: '大足区', value: 1 },
      { name: '渝北区', value: 4 },
      { name: '巴南区', value: 2 },
      { name: '黔江区', value: 1 },
      { name: '长寿区', value: 1 }
    ]
  }
  return countyCounts[provinceId] || []
}

const loadMapData = async (mapType, id) => {
  let mapName = ''
  
  if (mapType === 'country') {
    mapName = 'china'
    echarts.registerMap(mapName, chinaGeoJson)
    return { mapName, geoJson: chinaGeoJson }
  } else if (mapType === 'province') {
    const pinyin = provincePinyinMap[id]
    if (!pinyin) {
      console.warn(`省份ID ${id} 未找到对应的拼音`)
      return null
    }
    
    mapName = `province_${id}`
    
    if (provinceGeoJsonMap[pinyin]) {
      echarts.registerMap(mapName, provinceGeoJsonMap[pinyin])
      return { mapName, geoJson: provinceGeoJsonMap[pinyin] }
    }
    
    try {
      const geoJson = await import(`../assets/echarts_map/json/province/${pinyin}.json`)
      provinceGeoJsonMap[pinyin] = geoJson.default || geoJson
      echarts.registerMap(mapName, provinceGeoJsonMap[pinyin])
      return { mapName, geoJson: provinceGeoJsonMap[pinyin] }
    } catch (error) {
      console.warn(`省份地图数据加载失败: ${pinyin}`, error)
      return null
    }
  } else if (mapType === 'county') {
    mapName = `county_${id}`
    try {
      const geoJson = await import(`../assets/echarts_map/geometryCouties/${id}.json`)
      echarts.registerMap(mapName, geoJson.default || geoJson)
      return { mapName, geoJson: geoJson.default || geoJson }
    } catch (error) {
      console.warn(`区县地图数据加载失败: ${id}`, error)
      return null
    }
  }
  
  return null
}

const initMapChart = async (mapDataToUse = mapData, mapName = 'china', center = [104.114129, 37.550339], zoom = 1.2) => {
  if (mapChart) {
    mapChart.dispose()
  }
  
  mapChart = echarts.init(mapChartRef.value)
  
  const isCountyLevel = currentMapLevel.value === 2
  const maxVal = isCountyLevel ? 20 : (currentMapLevel.value === 1 ? 30 : 50)
  const emphasisFontSize = isCountyLevel ? 11 : 12
  const mapZoom = zoom
  const mapCenter = center
  
  const mapChartOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(0, 26, 102, 0.95)',
      borderColor: '#00d6ff',
      borderWidth: 1,
      padding: [12, 16],
      textStyle: {
        color: '#e8f4ff',
        fontSize: 14,
        fontWeight: 'bold'
      },
      formatter: function(params) {
        if (params.data && params.data.value !== undefined) {
          return `<div style="font-size: 15px; font-weight: bold; margin-bottom: 8px; color: #00d6ff;">${params.name}</div>
                  <div style="color: #00d6ff; font-size: 20px; font-weight: bold;">${params.data.value} 篇</div>`
        }
        return `<div style="font-size: 14px; font-weight: bold; color: #e8f4ff;">${params.name}</div>`
      }
    },
    visualMap: {
      show: true,
      type: 'continuous',
      min: 0,
      max: maxVal,
      left: 'right',
      top: 'center',
      text: ['高', '低'],
      textStyle: {
        color: '#e8f4ff',
        fontSize: 12,
        fontWeight: 'bold'
      },
      inRange: {
        color: ['rgba(59, 130, 246, 0.2)', 'rgba(59, 130, 246, 0.4)', 'rgba(0, 214, 255, 0.6)', 'rgba(0, 214, 255, 0.8)', 'rgba(103, 232, 249, 0.95)']
      },
      itemWidth: 15,
      itemHeight: 120,
      borderColor: '#00d6ff',
      borderWidth: 1,
      backgroundColor: 'rgba(0, 26, 102, 0.8)',
      textGap: 8
    },
    series: [
      {
        name: '文献数量',
        type: 'map',
        map: mapName,
        data: mapDataToUse,
        roam: true,
        zoom: mapZoom,
        center: mapCenter,
        label: {
          show: false
        },
        itemStyle: {
          areaColor: function(params) {
            const value = params.data ? params.data.value : 0
            const ratio = Math.min(value / maxVal, 1)
            const colors = ['rgba(59, 130, 246, 0.3)', 'rgba(59, 130, 246, 0.5)', 'rgba(0, 214, 255, 0.7)', 'rgba(0, 214, 255, 0.9)', 'rgba(103, 232, 249, 0.95)']
            const index = Math.floor(ratio * (colors.length - 1))
            return colors[index]
          },
          borderColor: '#00d6ff',
          borderWidth: isCountyLevel ? 1 : 1.5,
          shadowColor: 'rgba(0, 214, 255, 0.2)',
          shadowBlur: 10
        },
        emphasis: {
          itemStyle: {
            areaColor: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(0, 214, 255, 0.6)' },
              { offset: 1, color: 'rgba(59, 130, 246, 0.4)' }
            ]),
            borderColor: '#67e8f9',
            borderWidth: 2,
            shadowColor: 'rgba(0, 214, 255, 0.8)',
            shadowBlur: 20
          },
          label: {
            color: '#ffffff',
            fontSize: emphasisFontSize,
            fontWeight: 'bold',
            textBorderColor: '#00d6ff',
            textBorderWidth: 3,
            shadowColor: 'rgba(0, 214, 255, 0.9)',
            shadowBlur: 15,
            shadowOffsetY: 2
          }
        },
        animationDuration: 1500,
        animationEasing: 'cubicOut'
      }
    ]
  }

  mapChart.setOption(mapChartOption)

  mapChart.off('click')
  mapChart.on('click', function(params) {
    handleMapClick(params)
  })
}

const currentCity = ref('')

const handleMapClick = async (params) => {
  if (params.name && params.seriesType === 'map') {
    if (currentMapLevel.value === 0) {
      const provinceId = provinceIdMap[params.name]
      if (provinceId) {
        currentProvince.value = params.name
        currentMapLevel.value = 1
        
        const mapResult = await loadMapData('province', provinceId)
        const center = provinceCoordMap[params.name] || [104.114129, 37.550339]
        const countyData = generateCountyData(provinceId)
        
        if (mapResult) {
          initMapChart(countyData.length > 0 ? countyData : [], mapResult.mapName, center, 6)
        } else {
          initMapChart(countyData.length > 0 ? countyData : [], 'china', center, 6)
        }
      }
    } else if (currentMapLevel.value === 1) {
      currentCity.value = params.name
      currentMapLevel.value = 2
      
      const provinceId = provinceIdMap[currentProvince.value]
      const countyData = generateCountyData(provinceId)
      const center = provinceCoordMap[currentProvince.value] || [104.114129, 37.550339]
      
      initMapChart(countyData.length > 0 ? countyData : [], `province_${provinceId}`, center, 8)
    }
  }
}

const handleBackToProvince = () => {
  if (currentMapLevel.value === 2) {
    currentMapLevel.value = 1
    currentCity.value = ''
    
    const provinceId = provinceIdMap[currentProvince.value]
    const center = provinceCoordMap[currentProvince.value] || [104.114129, 37.550339]
    const countyData = generateCountyData(provinceId)
    
    initMapChart(countyData.length > 0 ? countyData : [], `province_${provinceId}`, center, 6)
  } else if (currentMapLevel.value === 1) {
    currentMapLevel.value = 0
    currentProvince.value = ''
    currentCity.value = ''
    
    initMapChart(mapData, 'china', [104.114129, 37.550339], 1.2)
  }
}

const initRingChart = (dom, data) => {
  const chart = echarts.init(dom)
  const colorPalette = [
    new echarts.graphic.LinearGradient(0, 0, 1, 1, [
      { offset: 0, color: '#00d6ff' },
      { offset: 0.5, color: '#0099ff' },
      { offset: 1, color: '#0066cc' }
    ]),
    new echarts.graphic.LinearGradient(0, 0, 1, 1, [
      { offset: 0, color: '#67e8f9' },
      { offset: 0.5, color: '#22d3ee' },
      { offset: 1, color: '#06b6d4' }
    ]),
    new echarts.graphic.LinearGradient(0, 0, 1, 1, [
      { offset: 0, color: '#a5f3fc' },
      { offset: 0.5, color: '#67e8f9' },
      { offset: 1, color: '#22d3ee' }
    ]),
    new echarts.graphic.LinearGradient(0, 0, 1, 1, [
      { offset: 0, color: '#38bdf8' },
      { offset: 0.5, color: '#0ea5e9' },
      { offset: 1, color: '#0284c7' }
    ]),
    new echarts.graphic.LinearGradient(0, 0, 1, 1, [
      { offset: 0, color: '#7dd3fc' },
      { offset: 0.5, color: '#38bdf8' },
      { offset: 1, color: '#0ea5e9' }
    ]),
    new echarts.graphic.LinearGradient(0, 0, 1, 1, [
      { offset: 0, color: '#00ffff' },
      { offset: 0.5, color: '#00d4ff' },
      { offset: 1, color: '#00a8cc' }
    ])
  ]
  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(0, 26, 102, 0.95)',
      borderColor: '#00d6ff',
      borderWidth: 1,
      padding: [12, 16],
      textStyle: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: 'bold'
      },
      formatter: params => {
        return `<div style="font-size: 14px; margin-bottom: 6px; color: #ffffff;">${params.name}</div>
                <div style="font-size: 18px; color: #00d6ff; font-weight: bold; text-shadow: 0 0 10px rgba(0, 214, 255, 0.8);">${params.value}%</div>`
      },
      extraCssText: 'box-shadow: 0 0 20px rgba(0, 214, 255, 0.3); border-radius: 8px;'
    },
    legend: {
      orient: 'vertical',
      top: 'center',
      left: 'right',
      icon: 'circle',
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 12,
      data: data.map(item => item.name),
      textStyle: {
        color: '#e8f4ff',
        fontSize: 12,
        fontWeight: '500',
        textShadowColor: 'rgba(0, 214, 255, 0.5)',
        textShadowBlur: 4
      },
      pageTextStyle: {
        color: '#00d6ff'
      }
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '72%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          shadowColor: 'rgba(0, 214, 255, 0.4)',
          shadowBlur: 20,
          shadowOffsetX: 0,
          shadowOffsetY: 0
        },
        label: {
          show: false,
          position: 'center',
          fontSize: 16,
          fontWeight: 'bold',
          color: '#ffffff',
          textShadowColor: 'rgba(0, 214, 255, 0.9)',
          textShadowBlur: 10,
          formatter: '{b}\n{c}%'
        },
        emphasis: {
          scale: 1.12,
          itemStyle: {
            shadowColor: 'rgba(0, 214, 255, 0.8)',
            shadowBlur: 30,
            shadowOffsetX: 0,
            shadowOffsetY: 0
          },
          label: {
            show: true,
            fontSize: 18,
            fontWeight: 'bold',
            color: '#ffffff',
            textShadowColor: 'rgba(0, 214, 255, 0.9)',
            textShadowBlur: 15
          }
        },
        labelLine: {
          show: false
        },
        data: data.map((item, index) => ({
          ...item,
          itemStyle: {
            color: colorPalette[index % colorPalette.length]
          },
          emphasis: {
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 1, 1, [
                { offset: 0, color: '#ffffff' },
                { offset: 0.3, color: colorPalette[index % colorPalette.length]?.colorStops?.[0]?.color || '#00d6ff' },
                { offset: 1, color: colorPalette[index % colorPalette.length]?.colorStops?.[2]?.color || '#0066cc' }
              ])
            }
          }
        })),
        animationDuration: 2000,
        animationEasing: 'elasticOut',
        animationDelay: idx => idx * 100
      },
      {
        type: 'pie',
        radius: ['35%', '38%'],
        center: ['35%', '50%'],
        itemStyle: {
          color: 'rgba(0, 26, 102, 0.8)',
          borderColor: 'rgba(0, 214, 255, 0.3)',
          borderWidth: 2
        },
        label: {
          show: false
        },
        labelLine: {
          show: false
        },
        data: [{ value: 100 }],
        animationDuration: 1500,
        animationEasing: 'cubicOut'
      }
    ]
  }
  chart.setOption(option)
  return chart
}

const handleResize = () => {
  wordCloudChart?.resize()
  topicPieChart?.resize()
  disciplinePieChart?.resize()
  timelineChart?.resize()
  contributionChart?.resize()
  mapChart?.resize()
  sourceChart?.resize()
  typeChart?.resize()
  channelChart?.resize()
}

const loadChinaMap = async () => {
  try {
    await loadMapData('country', '')
    initMapChart(mapData, 'china', [104.114129, 37.550339], 1.2)
  } catch (e) {
    console.warn('中国地图加载失败', e)
    initMapChart(mapData, 'china', [104.114129, 37.550339], 1.2)
  }
}

onMounted(() => {
  initWordCloud()
  topicPieChart = initPieChart(topicPieRef.value, topicData)
  disciplinePieChart = initPieChart(disciplinePieRef.value, disciplineData)
  initTimelineChart()
  initContributionChart()
  
  loadChinaMap()
  
  sourceChart = initRingChart(sourceChartRef.value, sourceData)
  typeChart = initRingChart(typeChartRef.value, typeData)
  channelChart = initRingChart(channelChartRef.value, channelData)
  
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  wordCloudChart?.dispose()
  topicPieChart?.dispose()
  disciplinePieChart?.dispose()
  timelineChart?.dispose()
  contributionChart?.dispose()
  mapChart?.dispose()
  sourceChart?.dispose()
  typeChart?.dispose()
  channelChart?.dispose()
})
</script>

<style scoped>
.literature-analysis {
  color: #e8f4ff;
  background: linear-gradient(135deg, rgba(0, 26, 102, 0.6) 0%, rgba(0, 15, 51, 0.8) 100%);
  backdrop-filter: blur(25px);
  -webkit-backdrop-filter: blur(25px);
  border: 1px solid rgba(0, 102, 255, 0.25);
  border-radius: 18px;
  padding: 24px;
  box-shadow: 0 18px 36px rgba(0, 0, 0, 0.18);
  position: relative;
  overflow: hidden;
  min-height: 100vh;
}

.literature-analysis::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(59, 130, 246, 0.03) 0%, transparent 70%);
  animation: pulse 8s ease-in-out infinite;
  pointer-events: none;
}

.overview-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(135deg, rgba(0, 102, 255, 0.25) 0%, rgba(0, 64, 255, 0.15) 50%, rgba(0, 38, 153, 0.25) 100%);
  padding: 24px 32px;
  border-radius: 16px;
  margin-bottom: 24px;
  box-shadow: 0 8px 32px rgba(0, 26, 102, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(0, 102, 255, 0.3);
  backdrop-filter: blur(15px);
  -webkit-backdrop-filter: blur(15px);
  position: relative;
  overflow: hidden;
}

.overview-section::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(0, 102, 255, 0.2) 0%, transparent 60%);
  filter: blur(30px);
  pointer-events: none;
  animation: pulse 8s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 0.4;
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    opacity: 0.8;
    transform: translate(-50%, -50%) scale(1.1);
  }
}

.overview-title {
  font-size: 22px;
  font-weight: bold;
  color: #e8f4ff;
  text-shadow: 0 2px 10px rgba(0, 102, 255, 0.6), 0 0 30px rgba(0, 102, 255, 0.3);
  letter-spacing: 1px;
  position: relative;
  z-index: 1;
}

.overview-stats {
  display: flex;
  gap: 80px;
  position: relative;
  z-index: 1;
}

.stat-item {
  text-align: center;
  padding: 12px 24px;
  background: rgba(0, 102, 255, 0.2);
  border-radius: 12px;
  border: 1px solid rgba(0, 102, 255, 0.3);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: 0 4px 15px rgba(0, 26, 102, 0.3);
}

.stat-value {
  font-size: 36px;
  font-weight: bold;
  color: #00d6ff;
  text-shadow: 0 0 20px rgba(0, 214, 255, 0.8), 0 0 40px rgba(0, 102, 255, 0.4);
}

.stat-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
  margin-top: 6px;
  font-weight: 500;
}

.main-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
  position: relative;
  z-index: 1;
}

.row {
  display: flex;
  gap: 24px;
}

.col-4 {
  flex: 4;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.col-6 {
  flex: 6;
}

.col-8 {
  flex: 8;
}

.chart-card {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
  border-radius: 12px;
  padding: 24px;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.chart-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(59, 130, 246, 0.2);
}

.map-card {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
}

.map-card .chart-title {
  color: #fff;
  border-bottom-color: rgba(255, 255, 255, 0.12);
}

.chart-title {
  padding: 0.6rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 1.25rem;
  font-weight: bold;
  color: #fff;
  margin-bottom: 16px;
}

.map-controls {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
}

.control-btn {
  padding: 6px 12px;
  background: rgba(0, 102, 255, 0.3);
  border: 1px solid rgba(0, 102, 255, 0.4);
  border-radius: 6px;
  color: #00d6ff;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.control-btn:hover {
  background: rgba(0, 102, 255, 0.5);
  box-shadow: 0 0 12px rgba(0, 102, 255, 0.4);
}

.current-level {
  color: #00d6ff;
  font-size: 12px;
  font-weight: 500;
  padding: 4px 8px;
  background: rgba(0, 102, 255, 0.2);
  border-radius: 4px;
}

.chart-container {
  width: 100%;
  height: 320px;
  min-height: 280px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.02);
  position: relative;
}

.chart-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(0, 214, 255, 0.03) 0%, transparent 50%);
  pointer-events: none;
}

.map-container {
  height: 320px;
  min-height: 280px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.02);
  position: relative;
}

.map-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(0, 214, 255, 0.03) 0%, transparent 50%);
  pointer-events: none;
}

.col-4 .chart-container {
  height: 220px;
}

.col-8 .chart-container {
  height: 340px;
}

.ring-card {
  min-height: 240px;
}

@media (max-width: 1200px) {
  .row {
    flex-direction: column;
  }
  .col-4, .col-6, .col-8 {
    flex: 1;
  }
  
  .map-container {
    height: 350px;
  }
}

@media (max-width: 768px) {
  .literature-analysis {
    padding: 16px;
  }
  
  .overview-section {
    flex-direction: column;
    gap: 20px;
    padding: 20px;
  }
  
  .overview-stats {
    gap: 30px;
  }
  
  .stat-value {
    font-size: 28px;
  }
  
  .chart-container {
    height: 260px;
  }
  
  .map-container {
    height: 300px;
  }
  
  .col-4 .chart-container {
    height: 200px;
  }
}

@media (max-width: 480px) {
  .overview-stats {
    gap: 15px;
  }
  
  .stat-item {
    padding: 10px 15px;
  }
  
  .stat-value {
    font-size: 22px;
  }
  
  .chart-container {
    height: 220px;
  }
  
  .map-container {
    height: 260px;
  }
}
</style>