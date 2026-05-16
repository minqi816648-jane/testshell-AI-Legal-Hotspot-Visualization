<template>
  <div class="user-page-container">
    <header class="app-header">
      <div class="header-left">
        <img src="@/assets/logo.png" alt="logo" class="app-logo" />
        <span class="app-title">热点分析平台 - 管理后台</span>
      </div>
      <div class="header-right">
        <div class="avatar-wrapper">
          <div class="avatar">A</div>
          <span class="user-name">管理员</span>
          <span class="dropdown-arrow">▼</span>
        </div>
      </div>
    </header>

    <div class="main-layout">
      <aside class="sidebar">
        <nav class="sidebar-nav">
          <div
            v-for="item in menuItems"
            :key="item.key"
            class="nav-item"
            :class="{ active: activeMenu === item.key }"
            @click="activeMenu = item.key"
          >
            <span class="nav-icon">{{ item.icon }}</span>
            <span class="nav-label">{{ item.label }}</span>
          </div>
        </nav>
      </aside>

      <main class="main-content">
        <UserChats
          v-if="activeMenu === 'hotspot'"
          :key="refreshKey"
        />
        <HotInformation
          v-else-if="activeMenu === 'brief'"
          :key="'brief-' + refreshKey"
          :domain="selectedDomain"
          :date-range="[startDate, endDate]"
        />
        <LiteratureAnalysis
          v-else-if="activeMenu === 'analysis'"
          :key="'analysis-' + refreshKey"
          :domain="selectedDomain"
          :date-range="[startDate, endDate]"
        />
        <DataEntry
          v-else-if="activeMenu === 'entry'"
          :key="'entry-' + refreshKey"
        />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import UserChats from '@/components/usercharts.vue'
import HotInformation from '@/components/HotInformation.vue'
import LiteratureAnalysis from '@/components/LiteratureAnalysis.vue'
import DataEntry from '@/components/DataEntry.vue'

const activeMenu = ref('hotspot')
const selectedDomain = ref('all')
const refreshKey = ref(0)

const startDate = ref(getDefaultStartDate())
const endDate = ref(getDefaultEndDate())

const menuItems = [
  { key: 'hotspot', label: '热点趋势', icon: '🔥' },
  { key: 'brief', label: '热点简报', icon: '📰' },
  { key: 'analysis', label: '文献分析', icon: '📊' },
  { key: 'entry', label: '数据录入', icon: '📝' }
]

function getDefaultStartDate() {
  const date = new Date()
  date.setDate(date.getDate() - 30)
  return formatDate(date)
}

function getDefaultEndDate() {
  return formatDate(new Date())
}

function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
</script>

<style scoped>
.user-page-container {
  min-height: 100vh;
  background:
    linear-gradient(135deg, rgba(0, 26, 102, 0.35) 0%, rgba(0, 38, 153, 0.3) 50%, rgba(0, 26, 102, 0.35) 100%),
    url('../assets/back2.png') no-repeat center center / cover;
  background-color: #001a66;
  background-attachment: fixed;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.user-page-container::before {
  content: '';
  position: absolute;
  top: -30%;
  left: 50%;
  transform: translateX(-50%);
  width: 600px;
  height: 600px;
  background: radial-gradient(circle, rgba(0, 102, 255, 0.15) 0%, rgba(0, 64, 255, 0.08) 40%, transparent 70%);
  border-radius: 50%;
  filter: blur(40px);
  pointer-events: none;
  z-index: 0;
  animation: centerGlow 6s ease-in-out infinite alternate;
}

@keyframes centerGlow {
  0% {
    opacity: 0.5;
    transform: translateX(-50%) scale(1);
  }
  100% {
    opacity: 0.8;
    transform: translateX(-50%) scale(1.15);
  }
}

.user-page-container::after {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(circle at 20% 30%, rgba(0, 102, 255, 0.03) 1px, transparent 1px),
    radial-gradient(circle at 70% 60%, rgba(0, 102, 255, 0.03) 1px, transparent 1px),
    radial-gradient(circle at 45% 80%, rgba(0, 102, 255, 0.02) 1px, transparent 1px),
    radial-gradient(circle at 80% 15%, rgba(0, 102, 255, 0.02) 1px, transparent 1px);
  background-size: 120px 120px, 180px 180px, 150px 150px, 200px 200px;
  pointer-events: none;
  z-index: 0;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  background: rgba(0, 26, 102, 0.6);
  border-bottom: 1px solid rgba(0, 102, 255, 0.15);
  position: relative;
  z-index: 100;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.app-logo {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid rgba(0, 102, 255, 0.2);
}

.app-title {
  font-size: 18px;
  font-weight: 600;
  color: #e8f0ff;
  text-shadow: 0 0 10px rgba(0, 102, 255, 0.3);
}

.header-right {
  display: flex;
  align-items: center;
}

.avatar-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 20px;
  background: rgba(0, 102, 255, 0.1);
  border: 1px solid rgba(0, 102, 255, 0.2);
  cursor: pointer;
  transition: all 0.2s ease;
}

.avatar-wrapper:hover {
  background: rgba(0, 102, 255, 0.2);
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
}

.user-name {
  font-size: 14px;
  color: #dce6f8;
  font-weight: 500;
}

.dropdown-arrow {
  font-size: 10px;
  color: #9ab3ff;
}

.main-layout {
  display: flex;
  flex: 1;
  position: relative;
  z-index: 1;
}

.sidebar {
  width: 240px;
  flex-shrink: 0;
  background: rgba(0, 26, 102, 0.4);
  border-right: 1px solid rgba(0, 102, 255, 0.1);
  padding: 20px 0;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  cursor: pointer;
  transition: all 0.25s ease;
  border-left: 3px solid transparent;
}

.nav-item:hover {
  background: rgba(0, 102, 255, 0.08);
}

.nav-item.active {
  background: linear-gradient(135deg, rgba(0, 80, 200, 0.3) 0%, rgba(0, 60, 150, 0.2) 100%);
  border-left-color: #0080ff;
}

.nav-item.active .nav-icon,
.nav-item.active .nav-label {
  color: #00bfff;
}

.nav-icon {
  font-size: 18px;
}

.nav-label {
  font-size: 14px;
  color: #b8c8e0;
  font-weight: 500;
}

.main-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

@media screen and (max-width: 768px) {
  .sidebar {
    width: 60px;
  }

  .nav-label {
    display: none;
  }

  .nav-item {
    justify-content: center;
    padding: 12px 0;
  }

  .query-grid {
    grid-template-columns: 1fr;
  }

  .filter-row {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>