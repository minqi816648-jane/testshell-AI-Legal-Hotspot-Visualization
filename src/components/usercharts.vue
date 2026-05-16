<template>
  <div class="hot-trend">
    <!-- 标签页切换 - 右上方 -->
    <div class="tabs-container-right">
      <div class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          class="tab-item"
          :class="{ active: activeTab === tab.key }"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <!-- 年度趋势标签页 -->
    <div v-show="activeTab === 'trend'" class="tab-content">
      <!-- 发展年度趋势图 -->
      <div class="chart-section trend-chart-large">
        <div class="alltitle">发展年度趋势</div>
        <div ref="trendChart" class="chart-box-xl"></div>
      </div>

      <!-- 三大法律发展趋势对比折线图 -->
      <div class="chart-section trend-chart-large">
        <div class="alltitle">三大法律发展趋势</div>
        <div ref="lawTrendChart" class="chart-box-xl"></div>
      </div>
    </div>

    <!-- 查询区标签页 -->
    <div v-show="activeTab === 'query'" class="tab-content">
      <!-- 筛选区域 -->
      <div class="filter-section">
        <div class="filter-row">
          <div class="filter-item">
            <label>领域筛选</label>
            <select v-model="selectedDomain" @change="loadHotTopics">
              <option value="all">全部</option>
              <option value="AI">AI</option>
              <option value="法律">法律</option>
              <option value="信息">信息</option>
            </select>
          </div>
          <div class="filter-item">
            <label>起始日期</label>
            <input type="date" v-model="startDate" @change="loadHotTopics" />
          </div>
          <div class="filter-item">
            <label>结束日期</label>
            <input type="date" v-model="endDate" @change="loadHotTopics" />
          </div>
          <button class="filter-btn" @click="loadHotTopics">查询</button>
        </div>
      </div>

      <!-- 热点事件趋势图 -->
      <div class="chart-section">
        <div class="alltitle">近12个月热点事件趋势</div>
        <div ref="hotTrendChart" class="chart-box"></div>
      </div>

      <!-- 领域分布饼图 -->
      <div class="chart-section">
        <div class="alltitle">热点事件领域分布</div>
        <div ref="domainPieChart" class="chart-box"></div>
      </div>

      <!-- 热点词云图 -->
      <div class="chart-section">
        <div class="alltitle">热点词云图</div>
        <div ref="wordcloud" class="wordcloud-box"></div>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import 'echarts-wordcloud'
import { getHotTopics } from '@/api'

export default {
  name: 'HotInformation',
  props: {
    chartData: {
      type: Object,
      default: () => ({ wordcloud: [], ringpie: {}, map: [] })
    },
    domain: {
      type: String,
      default: 'all'
    },
    dateRange: {
      type: Array,
      default: () => []
    }
  },
  data() {
    const now = new Date()
    const twelveMonthsAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
    
    return {
      activeTab: 'trend',
      tabs: [
        { key: 'trend', label: '年度趋势' },
        { key: 'query', label: '查询区' }
      ],
      selectedDomain: 'all',
      startDate: twelveMonthsAgo.toISOString().split('T')[0],
      endDate: now.toISOString().split('T')[0],
      hotTopicsList: [],
      hotTrendChartInstance: null,
      domainPieChartInstance: null,
      trendData: [
        { year: '2015', value: 26 },
        { year: '2016', value: 37 },
        { year: '2017', value: 17 },
        { year: '2018', value: 36 },
        { year: '2019', value: 30 },
        { year: '2020', value: 32 },
        { year: '2021', value: 52 },
        { year: '2022', value: 48 },
        { year: '2023', value: 71 },
        { year: '2024', value: 76 }
      ],
      wordcloudData: [
        { name: '刑法规制', value: 1500 },
        { name: '数据犯罪', value: 1200 },
        { name: '数据法益', value: 1100 },
        { name: '个人数据', value: 980 },
        { name: '大数据', value: 920 },
        { name: '数据安全', value: 880 },
        { name: '法律规制', value: 850 },
        { name: '网络爬虫', value: 780 },
        { name: '开放政府数据', value: 650 },
        { name: '数据财产法益', value: 620 },
        { name: '时间序列', value: 580 },
        { name: '替代数据法', value: 520 }
      ],
      lawTrendData: [
        { year: '2013', securityLaw: 24, dataLaw: 35, privacyLaw: 30 },
        { year: '2014', securityLaw: 27, dataLaw: 27, privacyLaw: 27 },
        { year: '2015', securityLaw: 26, dataLaw: 26, privacyLaw: 26 },
        { year: '2016', securityLaw: 37, dataLaw: 37, privacyLaw: 37 },
        { year: '2017', securityLaw: 40, dataLaw: 17, privacyLaw: 47 },
        { year: '2018', securityLaw: 45, dataLaw: 36, privacyLaw: 56 },
        { year: '2019', securityLaw: 60, dataLaw: 30, privacyLaw: 60 },
        { year: '2020', securityLaw: 80, dataLaw: 32, privacyLaw: 72 },
        { year: '2021', securityLaw: 120, dataLaw: 52, privacyLaw: 82 },
        { year: '2022', securityLaw: 130, dataLaw: 48, privacyLaw: 100 },
        { year: '2023', securityLaw: 159, dataLaw: 71, privacyLaw: 121 },
        { year: '2024', securityLaw: 160, dataLaw: 76, privacyLaw: 150 }
      ],
      hotTopicsData: []
    }
  },
  computed: {
    hasData() {
      return this.chartData.wordcloud.length > 0 ||
             Object.keys(this.chartData.ringpie).length > 0 ||
             this.chartData.map.length > 0
    }
  },
  watch: {
    domain: {
      handler() {
        this.$nextTick(() => {
          this.initTrendChart()
          this.initLawTrendChart()
          this.drawWordCloud()
        })
      }
    },
    dateRange: {
      handler() {
        this.$nextTick(() => {
          this.initTrendChart()
          this.initLawTrendChart()
          this.drawWordCloud()
        })
      }
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.loadHotTopics()
      this.initTrendChart()
      this.initLawTrendChart()
      this.drawWordCloud()
    })
  },
  beforeUnmount() {
    if (this.trendChartInstance) this.trendChartInstance.dispose()
    if (this.lawTrendChartInstance) this.lawTrendChartInstance.dispose()
    if (this.wordcloudChartInstance) this.wordcloudChartInstance.dispose()
    if (this.hotTrendChartInstance) this.hotTrendChartInstance.dispose()
    if (this.domainPieChartInstance) this.domainPieChartInstance.dispose()
    window.removeEventListener('resize', this.handleResize)
  },
  methods: {
    async loadHotTopics() {
      try {
        const params = {
          domain: this.selectedDomain === 'all' ? '' : this.selectedDomain,
          startDate: this.startDate,
          endDate: this.endDate
        }
        const data = await getHotTopics(params)
        this.hotTopicsList = data.data || []
        this.hotTopicsData = data.data || []
        
        this.$nextTick(() => {
          this.initHotTrendChart()
          this.initDomainPieChart()
        })
      } catch (error) {
        console.error('加载热点事件数据失败:', error)
        this.hotTopicsList = this.getMockHotTopics()
        this.hotTopicsData = this.hotTopicsList
        this.$nextTick(() => {
          this.initHotTrendChart()
          this.initDomainPieChart()
        })
      }
    },
    getMockHotTopics() {
      const now = new Date()
      const mockData = []
      const domains = ['AI', '法律', '信息']
      const titles = {
        AI: ['AI大模型发布', '人工智能伦理规范', '机器学习算法突破', '自动驾驶技术进展'],
        法律: ['数据安全法实施', '个人信息保护条例', '网络安全法规更新', '数据隐私保护'],
        信息: ['5G技术普及', '数据中心建设', '信息安全防护', '云计算发展']
      }
      
      for (let i = 0; i < 12; i++) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, Math.floor(Math.random() * 28) + 1)
        const domain = domains[Math.floor(Math.random() * domains.length)]
        const titleList = titles[domain]
        mockData.push({
          id: i + 1,
          title: titleList[Math.floor(Math.random() * titleList.length)],
          event_date: date.toISOString().split('T')[0],
          domain: domain,
          heat_index: Math.floor(Math.random() * 60) + 40,
          description: '这是一条热点事件描述信息'
        })
      }
      return mockData
    },
    initHotTrendChart() {
      const dom = this.$refs.hotTrendChart
      if (!dom) return
      
      if (this.hotTrendChartInstance) {
        this.hotTrendChartInstance.dispose()
      }
      
      this.hotTrendChartInstance = echarts.init(dom)
      
      const monthlyData = this.getMonthlyHeatData()
      
      this.hotTrendChartInstance.setOption({
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(0, 26, 102, 0.95)',
          borderColor: '#3b82f6',
          borderWidth: 2,
          padding: [12, 16],
          textStyle: {
            color: '#fff',
            fontSize: 14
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
            return `<div style="font-weight: bold; font-size: 16px; margin-bottom: 8px;">${data.axisValue}</div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: #f97316;"></span>
                      <span>平均热度：</span>
                      <span style="font-weight: bold; color: #f97316;">${data.value}</span>
                    </div>`
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '8%',
          top: '15%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: monthlyData.labels,
          interval: 10,
          axisLine: {
            lineStyle: {
              color: '#3b82f6',
              width: 2
            }
          },
          axisLabel: {
            color: '#e8f4ff',
            fontSize: 11,
            fontWeight: 'bold',
            margin: 10,
            rotate: 30,
            formatter: function(value) {
              const parts = value.split('-')
              return parts[1] + '月'
            }
          },
          axisTick: {
            show: false
          }
        },
        yAxis: {
          type: 'value',
          name: '热度指数',
          nameTextStyle: {
            color: '#e8f4ff',
            fontSize: 12,
            padding: [0, 0, 10, 0]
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
            margin: 10
          },
          splitLine: {
            lineStyle: {
              type: 'dashed',
              color: 'rgba(59, 130, 246, 0.3)'
            }
          },
          min: 50,
          max: 100
        },
        series: [
          {
            name: '热度指数',
            type: 'line',
            smooth: 0.6,
            symbol: 'circle',
            symbolSize: 10,
            data: monthlyData.values,
            lineStyle: {
              width: 4,
              color: '#f97316',
              shadowColor: 'rgba(249, 115, 22, 0.5)',
              shadowBlur: 10
            },
            itemStyle: {
              color: '#f97316',
              borderColor: '#fff',
              borderWidth: 3,
              shadowColor: 'rgba(249, 115, 22, 0.8)',
              shadowBlur: 15
            },
            emphasis: {
              scale: 1.5,
              itemStyle: {
                color: '#fb923c',
                borderColor: '#fff',
                borderWidth: 4
              }
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(249, 115, 22, 0.6)' },
                { offset: 0.5, color: 'rgba(249, 115, 22, 0.3)' },
                { offset: 1, color: 'rgba(249, 115, 22, 0.05)' }
              ])
            },
            animationDuration: 2000,
            animationEasing: 'cubicOut'
          }
        ]
      })
    },
    getMonthlyHeatData() {
      const result = { labels: [], values: [] }
      const now = new Date()
      
      for (let i = 11; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
        const monthLabel = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        result.labels.push(monthLabel)
        
        const monthlyTopics = this.hotTopicsData.filter(item => {
          const itemDate = new Date(item.event_date)
          return itemDate.getFullYear() === date.getFullYear() && 
                 itemDate.getMonth() === date.getMonth()
        })
        
        if (monthlyTopics.length > 0) {
          const avgHeat = Math.round(monthlyTopics.reduce((sum, item) => sum + item.heat_index, 0) / monthlyTopics.length)
          result.values.push(avgHeat)
        } else {
          result.values.push(0)
        }
      }
      return result
    },
    initDomainPieChart() {
      const dom = this.$refs.domainPieChart
      if (!dom) return
      
      if (this.domainPieChartInstance) {
        this.domainPieChartInstance.dispose()
      }
      
      this.domainPieChartInstance = echarts.init(dom)
      
      const domainCounts = this.hotTopicsData.reduce((acc, item) => {
        acc[item.domain] = (acc[item.domain] || 0) + 1
        return acc
      }, {})
      
      const pieData = Object.keys(domainCounts).map(key => ({
        name: key,
        value: domainCounts[key]
      }))
      
      const colors = ['#3b82f6', '#10b981', '#f97316', '#8b5cf6']
      
      this.domainPieChartInstance.setOption({
        tooltip: {
          trigger: 'item',
          backgroundColor: 'rgba(0, 26, 102, 0.95)',
          borderColor: '#3b82f6',
          borderWidth: 2,
          padding: [12, 16],
          textStyle: {
            color: '#fff',
            fontSize: 14
          },
          formatter: params => {
            const percent = ((params.value / this.hotTopicsData.length) * 100).toFixed(1)
            return `<div style="font-weight: bold; font-size: 15px; margin-bottom: 6px;">${params.name}</div>
                    <div style="display: flex; align-items: center; justify-content: space-between; gap: 20px;">
                      <span>数量：</span>
                      <span style="font-weight: bold; color: ${params.color};">${params.value} 条</span>
                    </div>
                    <div style="display: flex; align-items: center; justify-content: space-between; gap: 20px;">
                      <span>占比：</span>
                      <span style="font-weight: bold; color: ${params.color};">${percent}%</span>
                    </div>`
          }
        },
        legend: {
          orient: 'horizontal',
          bottom: 15,
          left: 'center',
          textStyle: {
            color: '#e8f4ff',
            fontSize: 12,
            fontWeight: 'bold'
          },
          itemWidth: 20,
          itemHeight: 10,
          itemGap: 25
        },
        series: [
          {
            name: '领域分布',
            type: 'pie',
            radius: ['35%', '65%'],
            center: ['50%', '50%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 8,
              borderColor: '#1e3a5f',
              borderWidth: 3
            },
            label: {
              show: true,
              color: '#e8f4ff',
              fontSize: 12,
              fontWeight: 'bold',
              formatter: '{b}: {d}%'
            },
            labelLine: {
              show: true,
              lineStyle: {
                color: '#3b82f6'
              },
              length: 15,
              length2: 10
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 14,
                fontWeight: 'bold'
              },
              itemStyle: {
                shadowBlur: 20,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.3)'
              }
            },
            data: pieData.map((item, index) => ({
              ...item,
              itemStyle: { color: colors[index % colors.length] }
            })),
            animationDuration: 1500,
            animationEasing: 'cubicOut'
          }
        ]
      })
    },
    initTrendChart() {
      const dom = this.$refs.trendChart
      if (!dom) return
      this.trendChartInstance = echarts.init(dom)
      this.trendChartInstance.setOption({
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(0, 26, 102, 0.95)',
          borderColor: '#3b82f6',
          borderWidth: 2,
          padding: [12, 16],
          textStyle: {
            color: '#fff',
            fontSize: 14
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
                      <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: #00d6ff;"></span>
                      <span>论文数量：</span>
                      <span style="font-weight: bold; color: #00d6ff;">${data.value} 篇</span>
                    </div>`
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '8%',
          top: '15%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: this.trendData.map(item => item.year),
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
            margin: 12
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
            padding: [0, 0, 10, 0]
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
            margin: 10
          },
          splitLine: {
            lineStyle: {
              type: 'dashed',
              color: 'rgba(59, 130, 246, 0.3)'
            }
          }
        },
        series: [
          {
            name: '论文数量',
            type: 'line',
            smooth: 0.6,
            symbol: 'circle',
            symbolSize: 10,
            data: this.trendData.map(item => item.value),
            lineStyle: {
              width: 4,
              color: '#00d6ff',
              shadowColor: 'rgba(0, 214, 255, 0.5)',
              shadowBlur: 10
            },
            itemStyle: {
              color: '#00d6ff',
              borderColor: '#fff',
              borderWidth: 3,
              shadowColor: 'rgba(0, 214, 255, 0.8)',
              shadowBlur: 15
            },
            emphasis: {
              scale: 1.5,
              itemStyle: {
                color: '#00ffff',
                borderColor: '#fff',
                borderWidth: 4
              }
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(0, 214, 255, 0.6)' },
                { offset: 0.5, color: 'rgba(0, 214, 255, 0.3)' },
                { offset: 1, color: 'rgba(0, 214, 255, 0.05)' }
              ])
            },
            animationDuration: 2000,
            animationEasing: 'cubicOut'
          }
        ]
      })
      this.handleResize = () => {
        this.trendChartInstance?.resize()
        this.lawTrendChartInstance?.resize()
        this.wordcloudChartInstance?.resize()
      }
      window.addEventListener('resize', this.handleResize)
    },

    initLawTrendChart() {
      const dom = this.$refs.lawTrendChart
      if (!dom) return
      this.lawTrendChartInstance = echarts.init(dom)
      this.lawTrendChartInstance.setOption({
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(0, 26, 102, 0.95)',
          borderColor: '#3b82f6',
          borderWidth: 2,
          padding: [12, 16],
          textStyle: {
            color: '#fff',
            fontSize: 13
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
            let result = `<div style="font-weight: bold; font-size: 15px; margin-bottom: 10px; border-bottom: 1px solid rgba(255,255,255,0.2); padding-bottom: 8px;">${params[0].axisValue}年</div>`
            params.forEach(param => {
              const color = param.color
              result += `<div style="display: flex; align-items: center; justify-content: space-between; gap: 20px; margin: 6px 0;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: ${color};"></span>
                  <span>${param.seriesName}：</span>
                </div>
                <span style="font-weight: bold; color: ${color};">${param.value} 篇</span>
              </div>`
            })
            return result
          }
        },
        legend: {
          data: ['网络安全法', '数据安全法', '个人信息保护法'],
          textStyle: {
            color: '#e8f4ff',
            fontSize: 12,
            fontWeight: 'bold'
          },
          top: 8,
          itemWidth: 20,
          itemHeight: 10,
          itemGap: 25
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '10%',
          top: '18%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: this.lawTrendData.map(item => item.year),
          axisLine: {
            lineStyle: {
              color: '#3b82f6',
              width: 2
            }
          },
          axisLabel: {
            color: '#e8f4ff',
            fontSize: 11,
            fontWeight: 'bold',
            margin: 12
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
            padding: [0, 0, 10, 0]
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
            fontSize: 11,
            margin: 10
          },
          splitLine: {
            lineStyle: {
              type: 'dashed',
              color: 'rgba(59, 130, 246, 0.3)'
            }
          }
        },
        series: [
          {
            name: '网络安全法',
            type: 'line',
            smooth: 0.6,
            symbol: 'circle',
            symbolSize: 8,
            data: this.lawTrendData.map(item => item.securityLaw),
            lineStyle: {
              width: 3,
              color: '#ef4444',
              shadowColor: 'rgba(239, 68, 68, 0.5)',
              shadowBlur: 8
            },
            itemStyle: {
              color: '#ef4444',
              borderColor: '#fff',
              borderWidth: 2
            },
            emphasis: {
              scale: 1.4,
              itemStyle: {
                color: '#f87171',
                borderColor: '#fff',
                borderWidth: 3
              }
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(239, 68, 68, 0.5)' },
                { offset: 0.5, color: 'rgba(239, 68, 68, 0.2)' },
                { offset: 1, color: 'rgba(239, 68, 68, 0.02)' }
              ])
            },
            animationDuration: 2000,
            animationEasing: 'cubicOut'
          },
          {
            name: '数据安全法',
            type: 'line',
            smooth: 0.6,
            symbol: 'circle',
            symbolSize: 8,
            data: this.lawTrendData.map(item => item.dataLaw),
            lineStyle: {
              width: 3,
              color: '#3b82f6',
              shadowColor: 'rgba(59, 130, 246, 0.5)',
              shadowBlur: 8
            },
            itemStyle: {
              color: '#3b82f6',
              borderColor: '#fff',
              borderWidth: 2
            },
            emphasis: {
              scale: 1.4,
              itemStyle: {
                color: '#60a5fa',
                borderColor: '#fff',
                borderWidth: 3
              }
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(59, 130, 246, 0.5)' },
                { offset: 0.5, color: 'rgba(59, 130, 246, 0.2)' },
                { offset: 1, color: 'rgba(59, 130, 246, 0.02)' }
              ])
            },
            animationDuration: 2000,
            animationEasing: 'cubicOut'
          },
          {
            name: '个人信息保护法',
            type: 'line',
            smooth: 0.6,
            symbol: 'circle',
            symbolSize: 8,
            data: this.lawTrendData.map(item => item.privacyLaw),
            lineStyle: {
              width: 3,
              color: '#10b981',
              shadowColor: 'rgba(16, 185, 129, 0.5)',
              shadowBlur: 8
            },
            itemStyle: {
              color: '#10b981',
              borderColor: '#fff',
              borderWidth: 2
            },
            emphasis: {
              scale: 1.4,
              itemStyle: {
                color: '#34d399',
                borderColor: '#fff',
                borderWidth: 3
              }
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(16, 185, 129, 0.5)' },
                { offset: 0.5, color: 'rgba(16, 185, 129, 0.2)' },
                { offset: 1, color: 'rgba(16, 185, 129, 0.02)' }
              ])
            },
            animationDuration: 2000,
            animationEasing: 'cubicOut'
          }
        ]
      })
    },

    drawWordCloud() {
      const container = this.$refs.wordcloud
      if (!container) return
      
      if (this.wordcloudChartInstance) {
        this.wordcloudChartInstance.dispose()
      }
      
      this.wordcloudChartInstance = echarts.init(container)
      
      const colorPalette = [
        '#00d6ff', '#3b82f6', '#8b5cf6', '#ec4899', 
        '#f97316', '#eab308', '#22c55e', '#06b6d4',
        '#a855f7', '#f43f5e', '#14b8a6', '#6366f1'
      ]
      
      const option = {
        tooltip: {
          show: true,
          backgroundColor: 'rgba(0, 26, 102, 0.95)',
          borderColor: '#3b82f6',
          borderWidth: 2,
          padding: [12, 16],
          textStyle: {
            color: '#fff',
            fontSize: 14,
            fontWeight: 'bold'
          },
          formatter: params => {
            return `<div style="text-align: center;">
              <div style="font-size: 16px; margin-bottom: 6px;">${params.name}</div>
              <div style="font-size: 18px; color: #00d6ff; font-weight: bold;">${params.value} 篇</div>
            </div>`
          }
        },
        series: [{
          type: 'wordCloud',
          gridSize: 12,
          sizeRange: [16, 60],
          rotationRange: [-45, 45],
          rotationStep: 15,
          shape: 'circle',
          drawOutOfBound: false,
          textStyle: {
            fontFamily: 'Microsoft YaHei, sans-serif',
            fontWeight: 'bold',
            color: function() {
              return colorPalette[Math.floor(Math.random() * colorPalette.length)]
            }
          },
          emphasis: {
            focus: 'self',
            textStyle: {
              shadowBlur: 15,
              shadowColor: '#333',
              fontWeight: 'bold'
            }
          },
          data: this.wordcloudData
        }]
      }
      
      this.wordcloudChartInstance.setOption(option)
    }
  }
}
</script>

<style scoped>
.hot-trend {
  color: #e8f4ff;
  background: linear-gradient(135deg, rgba(0, 26, 102, 0.6) 0%, rgba(0, 15, 51, 0.8) 100%);
  backdrop-filter: blur(25px);
  border: 1px solid rgba(0, 102, 255, 0.25);
  border-radius: 18px;
  padding: 24px;
  box-shadow: 0 18px 36px rgba(0, 0, 0, 0.18);
  position: relative;
  overflow: hidden;
}

.hot-trend::before {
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

@keyframes pulse {
  0%, 100% {
    opacity: 0.5;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.1);
  }
}

.tabs-container-right {
  position: absolute;
  top: 20px;
  right: 24px;
  z-index: 10;
}

.tabs {
  display: flex;
  background: rgba(0, 26, 102, 0.6);
  border-radius: 12px;
  padding: 4px;
  border: 1px solid rgba(59, 130, 246, 0.3);
  backdrop-filter: blur(15px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}

.tab-item {
  padding: 10px 24px;
  font-size: 13px;
  font-weight: 600;
  color: #a8c0e8;
  background: transparent;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.tab-item:hover {
  color: #e8f4ff;
  background: rgba(59, 130, 246, 0.2);
}

.tab-item.active {
  color: #fff;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 3px;
  background: #00d6ff;
  border-radius: 2px;
}

.tab-content {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.trend-chart {
  margin-bottom: 1.5rem;
}

.trend-chart-large {
  margin-bottom: 1.8rem;
}

.chart-box-xl {
  width: 100%;
  height: 550px;
  min-height: 500px;
  padding: 24px;
  background: rgba(255, 255, 255, 0.02);
  position: relative;
  border-radius: 12px;
}

.chart-box-xl::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(0, 214, 255, 0.04) 0%, transparent 50%);
  pointer-events: none;
  border-radius: 12px;
}

.chart-box-large {
  width: 100%;
  height: 400px;
  min-height: 360px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.02);
  position: relative;
  border-radius: 8px;
}

.chart-box-large::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(0, 214, 255, 0.03) 0%, transparent 50%);
  pointer-events: none;
  border-radius: 8px;
}

.filter-section {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.04) 100%);
  border-radius: 12px;
  padding: 16px 20px;
  margin-bottom: 1rem;
  border: 1px solid rgba(59, 130, 246, 0.2);
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filter-item label {
  font-size: 12px;
  color: #e8f4ff;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.filter-item select,
.filter-item input[type="date"] {
  padding: 10px 14px;
  font-size: 14px;
  border: 1.5px solid rgba(59, 130, 246, 0.3);
  border-radius: 8px;
  background: rgba(0, 26, 102, 0.6);
  color: #e8f4ff;
  min-width: 140px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.filter-item select:hover,
.filter-item input[type="date"]:hover {
  border-color: rgba(59, 130, 246, 0.6);
}

.filter-item select:focus,
.filter-item input[type="date"]:focus {
  border-color: #3b82f6;
  outline: none;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
}

.filter-item select option {
  background: #001a66;
  color: #e8f4ff;
}

.filter-btn {
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-left: auto;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.filter-btn:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  box-shadow: 0 6px 18px rgba(59, 130, 246, 0.4);
  transform: translateY(-1px);
}

.filter-btn:active {
  transform: translateY(0);
}

.table-container {
  padding: 16px;
  overflow-x: auto;
}

.hot-table {
  width: 100%;
  border-collapse: collapse;
  background: rgba(0, 26, 102, 0.4);
  border-radius: 8px;
  overflow: hidden;
}

.hot-table thead {
  background: linear-gradient(90deg, rgba(59, 130, 246, 0.3) 0%, rgba(59, 130, 246, 0.1) 100%);
}

.hot-table th {
  padding: 12px 16px;
  text-align: left;
  font-size: 13px;
  font-weight: 600;
  color: #e8f4ff;
  letter-spacing: 0.5px;
  border-bottom: 2px solid rgba(59, 130, 246, 0.3);
  white-space: nowrap;
}

.hot-table td {
  padding: 12px 16px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.85);
  border-bottom: 1px solid rgba(59, 130, 246, 0.15);
  vertical-align: middle;
}

.hot-table tbody tr:hover {
  background: rgba(59, 130, 246, 0.1);
}

.hot-table tbody tr:last-child td {
  border-bottom: none;
}

.title-cell {
  font-weight: 500;
  color: #00d6ff;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.desc-cell {
  max-width: 250px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: rgba(255, 255, 255, 0.7);
}

.domain-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.domain-badge.ai {
  background: rgba(59, 130, 246, 0.3);
  color: #60a5fa;
}

.domain-badge.法律 {
  background: rgba(239, 68, 68, 0.3);
  color: #f87171;
}

.domain-badge.信息 {
  background: rgba(16, 185, 129, 0.3);
  color: #34d399;
}

.heat-bar {
  position: relative;
  width: 100%;
  max-width: 120px;
  height: 12px;
  background: rgba(59, 130, 246, 0.2);
  border-radius: 6px;
  overflow: hidden;
}

.heat-fill {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  background: linear-gradient(90deg, #f97316, #ef4444);
  border-radius: 6px;
  transition: width 0.5s ease;
}

.heat-text {
  position: absolute;
  right: -35px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 12px;
  font-weight: 600;
  color: #f97316;
  white-space: nowrap;
}

.empty-row td {
  text-align: center;
  padding: 30px;
  color: rgba(255, 255, 255, 0.4);
  font-style: italic;
}

.chart-section {
  margin-bottom: 1rem;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
  position: relative;
}

.chart-section:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(59, 130, 246, 0.2);
}

.alltitle {
  padding: 0.6rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 1.25rem;
  font-weight: bold;
  color: #fff;
  background: linear-gradient(90deg, rgba(59, 130, 246, 0.1) 0%, transparent 100%);
  border-left: 3px solid #3b82f6;
  margin: 0;
}

.chart-box {
  width: 100%;
  height: 500px;
  min-height: 450px;
  padding: 24px;
  background: rgba(255, 255, 255, 0.02);
  position: relative;
  border-radius: 12px;
}

.chart-box::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(0, 214, 255, 0.04) 0%, transparent 50%);
  pointer-events: none;
  border-radius: 12px;
}

.chart-box canvas {
  width: auto !important;
  height: auto !important;
  max-width: 100%;
  max-height: 100%;
}

.wordcloud-box {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  min-height: 420px;
  position: relative;
  width: 100%;
  height: 460px;
  overflow: hidden;
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.05) 0%, rgba(0, 214, 255, 0.05) 100%);
  border-radius: 8px;
}

.wordcloud-box::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.1) 0%, transparent 70%);
  pointer-events: none;
}

.wordcloud-box span {
  user-select: none;
}

@media (max-width: 768px) {
  .hot-trend {
    padding: 16px;
  }

  .page-title {
    font-size: 1.4rem;
  }

  .tabs-container-right {
    position: static;
    margin-bottom: 1rem;
    display: flex;
    justify-content: center;
  }

  .tab-item {
    padding: 10px 20px;
    font-size: 12px;
  }

  .chart-box {
    height: 260px;
    min-height: 220px;
  }

  .chart-box-large {
    height: 320px;
    min-height: 280px;
  }

  .chart-box-xl {
    height: 360px;
    min-height: 320px;
    padding: 16px;
  }

  .wordcloud-box {
    height: 300px;
    min-height: 260px;
  }

  .alltitle {
    font-size: 1.1rem;
    padding: 0.5rem 0.8rem;
  }
}

@media (max-width: 480px) {
  .chart-section {
    margin-bottom: 0.8rem;
  }

  .chart-box {
    height: 220px;
    padding: 12px;
  }

  .wordcloud-box {
    height: 260px;
  }
}
</style>