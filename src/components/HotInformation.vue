<template>
  <div class="hot-container">
    <h2 class="page-title">热点简报 · 法律与人工智能</h2>
    <ul class="hot-list">
      <li v-for="item in hotItems" :key="item.id" class="hot-item">
        <div class="item-thumb">
          <img :src="item.image" :alt="item.title" class="thumb-img" />
        </div>

        <div class="item-body">
          <div class="item-header">
            <span
              class="rank-badge"
              :class="{ 'rank-top': item.rank <= 3 }"
            >
              {{ item.rank <= 3 ? 'TOP' + item.rank : item.rank }}
            </span>
            <a class="item-title" href="#" @click.prevent>{{ item.title }}</a>
            <span
              v-for="tag in item.tags"
              :key="tag"
              class="item-tag"
            >{{ tag }}</span>
          </div>

          <p class="item-desc">{{ item.description }}</p>

          <div class="item-meta">
            <span class="meta-read">
              <i class="icon-eye" />
              阅读 {{ item.readCount }}
            </span>
            <span class="meta-source">
              来源：<a href="#" @click.prevent>{{ item.source }}</a>
            </span>
            <span v-if="item.author" class="meta-author">
              作者：<a href="#" @click.prevent>{{ item.author }}</a>
            </span>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, defineProps } from 'vue'

defineProps({
  domain: {
    type: String,
    default: 'all'
  },
  dateRange: {
    type: Array,
    default: () => []
  }
})

const hotItems = ref([
  {
    id: 1,
    rank: 1,
    title: 'AI法官辅助裁判第一案宣判，算法公正引热议',
    tags: ['人工智能', '司法改革'],
    description: '某地法院首次引入人工智能辅助量刑系统，引发关于算法透明度与司法裁量权边界的广泛讨论。',
    readCount: '1.2亿',
    source: '法治日报',
    author: '张明',
    image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="60" viewBox="0 0 80 60"%3E%3Crect width="80" height="60" fill="%230066cc"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="white" font-size="12" font-family="sans-serif"%3EAI%3C/text%3E%3C/svg%3E'
  },
  {
    id: 2,
    rank: 2,
    title: '深度伪造拟声诈骗频发，法律如何守住“数字人格”',
    tags: ['网络安全', '立法动态'],
    description: '利用AI换脸和语音合成技术的新型诈骗案件激增，专家呼吁加快《人工智能法》制定，明确深度伪造技术红线。',
    readCount: '9867万',
    source: '新华社',
    author: '李婷',
    image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="60" viewBox="0 0 80 60"%3E%3Crect width="80" height="60" fill="%236b5cf6"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="white" font-size="12" font-family="sans-serif"%3E深伪%3C/text%3E%3C/svg%3E'
  },
  {
    id: 3,
    rank: 3,
    title: '网络暴力司法解释出台，平台责任成焦点',
    tags: ['网络热点', '新规解读'],
    description: '两高联合发布《关于依法惩治网络暴力违法犯罪的指导意见》，明确“一键取证”与平台连带责任，引发大规模讨论。',
    readCount: '8250万',
    source: '最高检官网',
    author: '',
    image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="60" viewBox="0 0 80 60"%3E%3Crect width="80" height="60" fill="%2300bfff"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="white" font-size="12" font-family="sans-serif"%3E网暴%3C/text%3E%3C/svg%3E'
  },
  {
    id: 4,
    rank: 4,
    title: '生成式AI著作权案：“AI生成图”版权归属落锤',
    tags: ['知识产权', '人工智能'],
    description: '国内首例AI生成图片著作权纠纷案二审维持原判，法院认定用户输入提示词具有独创性，引发创作行业两极反响。',
    readCount: '7100万',
    source: '知识产权报',
    author: '王磊',
    image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="60" viewBox="0 0 80 60"%3E%3Crect width="80" height="60" fill="%235a4bda"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="white" font-size="12" font-family="sans-serif"%3E著作权%3C/text%3E%3C/svg%3E'
  },
  {
    id: 5,
    rank: 5,
    title: '欧盟《人工智能法案》正式生效，国内企业出海合规指南',
    tags: ['国际动态', '企业合规'],
    description: '全球首部全面监管AI的法律落地，高风险AI系统面临严格审查，中国科技公司需快速调整海外业务合规框架。',
    readCount: '6540万',
    source: '环球法律评论',
    author: '陈思远',
    image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="60" viewBox="0 0 80 60"%3E%3Crect width="80" height="60" fill="%230080ff"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="white" font-size="12" font-family="sans-serif"%3EEU%3C/text%3E%3C/svg%3E'
  },
  {
    id: 6,
    rank: 6,
    title: '热点追踪：算法推荐导致的“信息茧房”是否侵犯知情权？',
    tags: ['网络治理', '算法伦理'],
    description: '学者联合发起公益诉讼，主张短视频平台的算法推荐机制限制了用户获取多元信息，涉嫌侵害公民知情权与自主选择权。',
    readCount: '5380万',
    source: '南方周末',
    author: '刘芳',
    image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="60" viewBox="0 0 80 60"%3E%3Crect width="80" height="60" fill="%237c3aed"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="white" font-size="12" font-family="sans-serif"%3E算法%3C/text%3E%3C/svg%3E'
  }
])
</script>

<style scoped>
.hot-container {
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
  padding: 24px;
  box-sizing: border-box;
  background: rgba(0, 26, 102, 0.4);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(0, 102, 255, 0.15);
  border-radius: 14px;
  box-shadow: 0 18px 36px rgba(0, 0, 0, 0.2);
  color: #e8f0ff;
  font-family: 'Helvetica Neue', Helvetica, Arial, 'Microsoft YaHei', sans-serif;
}

.page-title {
  margin: 0 0 24px 0;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 1px;
  text-align: center;
  color: #c8d8f0;
}

.hot-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.hot-item {
  display: flex;
  gap: 16px;
  background: rgba(0, 38, 153, 0.3);
  border-radius: 10px;
  padding: 16px;
  transition: all 0.25s ease;
  cursor: pointer;
  border: 1px solid rgba(0, 102, 255, 0.1);
}

.hot-item:hover {
  background: rgba(0, 50, 180, 0.4);
  transform: translateX(4px);
  border-color: rgba(0, 102, 255, 0.25);
  box-shadow: 0 4px 16px rgba(0, 102, 255, 0.15);
}

.item-thumb {
  flex-shrink: 0;
  width: 80px;
  height: 60px;
  border-radius: 6px;
  overflow: hidden;
  background: rgba(0, 50, 150, 0.5);
  border: 1px solid rgba(0, 102, 255, 0.15);
}

.thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.item-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
}

.item-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 6px;
}

.rank-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  height: 22px;
  padding: 0 6px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 700;
  background: rgba(0, 80, 200, 0.5);
  color: #c8d8f0;
  flex-shrink: 0;
  border: 1px solid rgba(0, 102, 255, 0.3);
}

.rank-top {
  background: linear-gradient(135deg, #6b5cf6 0%, #5a4bda 100%);
  color: #fff;
  border-color: #818cf8;
  box-shadow: 0 0 12px rgba(107, 92, 246, 0.3);
}

.item-title {
  font-size: 15px;
  font-weight: 600;
  color: #e8f0ff;
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  min-width: 0;
}

.item-title:hover {
  text-decoration: underline;
  color: #00bfff;
}

.item-tag {
  display: inline-block;
  padding: 2px 8px;
  font-size: 11px;
  border: 1px solid rgba(0, 150, 255, 0.4);
  color: #90c8f0;
  background: rgba(0, 102, 255, 0.1);
  border-radius: 12px;
  white-space: nowrap;
  flex-shrink: 0;
}

.item-desc {
  margin: 0 0 8px 0;
  font-size: 13px;
  line-height: 1.5;
  color: #b8c8e0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 12px;
  color: #a0b8e8;
}

.meta-read {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #00bfff;
  font-weight: 500;
}

.icon-eye::before {
  content: "👁";
  font-size: 12px;
}

.meta-source a,
.meta-author a {
  color: #a0b8e8;
  text-decoration: none;
}

.meta-source a:hover,
.meta-author a:hover {
  color: #c8d8f0;
  text-decoration: underline;
}

@media (max-width: 600px) {
  .hot-item {
    flex-direction: column;
  }
  .item-thumb {
    width: 100%;
    height: 120px;
  }
  .rank-badge {
    min-width: 26px;
    height: 18px;
    font-size: 11px;
  }
}
</style>