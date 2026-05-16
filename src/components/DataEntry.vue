<template>
  <div class="data-entry-container">
    <div class="toast-overlay" v-if="toasts.length > 0">
      <div
        v-for="(toast, idx) in toasts"
        :key="toast.id"
        :class="['toast', toast.type]"
        :style="{ zIndex: 9999 + idx }"
      >
        <span v-html="toast.icon"></span>
        {{ toast.message }}
      </div>
    </div>

    <div class="tabs-nav">
      <button
        type="button"
        :class="['tab-btn', { active: activeTab === 'hot' }]"
        @click="activeTab = 'hot'"
      >
        <span class="tab-dot dot-hot"></span>
        热点事件录入
        <span class="badge">独立提交</span>
      </button>
      <button
        type="button"
        :class="['tab-btn', { active: activeTab === 'literature' }]"
        @click="activeTab = 'literature'"
      >
        <span class="tab-dot dot-doc"></span>
        文献及作者信息录入
        <span class="badge">合并提交</span>
      </button>
    </div>

    <div class="tabs-content">
      <div class="tab-panel" v-show="activeTab === 'hot'">
        <div class="card">
          <div class="card-header">
            <span class="header-dot dot-hot"></span>
            <h2>热点事件录入</h2>
            <span class="badge">独立提交</span>
          </div>
          <div class="card-body">
            <form @submit.prevent="submitHotEvent" id="form-hot-event">
              <div class="form-group">
                <label class="form-label" for="hot-title">标题 <span class="required-star">*</span></label>
                <input type="text" id="hot-title" v-model="hotEventForm.title" placeholder="请输入热点事件标题" required maxlength="200" />
              </div>
              <div class="form-group">
                <label class="form-label" for="hot-date">日期 <span class="required-star">*</span></label>
                <input type="date" id="hot-date" v-model="hotEventForm.date" required />
              </div>
              <div class="form-group">
                <label class="form-label">领域 &amp; 热度等级</label>
                <div class="form-row">
                  <div class="form-col">
                    <select v-model="hotEventForm.domain" required>
                      <option value="" disabled>-- 请选择领域 --</option>
                      <option value="科技">科技</option>
                      <option value="经济">经济</option>
                      <option value="政治">政治</option>
                      <option value="社会">社会</option>
                      <option value="文化">文化</option>
                      <option value="教育">教育</option>
                      <option value="医疗">医疗</option>
                      <option value="环境">环境</option>
                      <option value="体育">体育</option>
                      <option value="娱乐">娱乐</option>
                      <option value="军事">军事</option>
                      <option value="国际">国际</option>
                    </select>
                  </div>
                  <div class="form-col">
                    <select v-model="hotEventForm.heatLevel">
                      <option value="" disabled>-- 热度等级 --</option>
                      <option value="极高">🔥 极高 (90-100)</option>
                      <option value="高">🔴 高 (70-89)</option>
                      <option value="中">🟡 中 (40-69)</option>
                      <option value="低">🟢 低 (0-39)</option>
                    </select>
                  </div>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="hot-heat-index">热度指数 <span class="required-star">*</span></label>
                <div class="input-with-suffix">
                  <input type="number" id="hot-heat-index" v-model.number="hotEventForm.heatIndex" placeholder="请输入热度指数" min="0" max="100" step="1" required />
                  <span class="suffix-text">0-100</span>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="hot-description">描述 <span class="required-star">*</span></label>
                <textarea id="hot-description" v-model="hotEventForm.description" placeholder="请输入热点事件的详细描述..." rows="4" required maxlength="2000"></textarea>
              </div>

              <div class="section-divider">
                <svg class="divider-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                </svg>
                <span>相关热点链接</span>
              </div>

              <div v-for="(link, index) in hotLinkList" :key="link.uid" class="link-row">
                <span class="row-number">链接 {{ index + 1 }}</span>
                <div class="link-col">
                  <div class="link-col-label">链接地址</div>
                  <input type="url" v-model="link.url" placeholder="https://example.com" />
                </div>
                <div class="link-col">
                  <div class="link-col-label">链接名称</div>
                  <input type="text" v-model="link.title" placeholder="例如：相关报道" maxlength="200" />
                </div>
                <div class="delete-col">
                  <button type="button" class="btn-delete-row" @click="removeHotLink(index)"
                    :disabled="hotLinkList.length <= 1"
                    :style="hotLinkList.length <= 1 ? { opacity: 0.35, cursor: 'not-allowed', pointerEvents: 'none' } : {}"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                      <path d="M10 11v6"/>
                      <path d="M14 11v6"/>
                    </svg>
                  </button>
                </div>
              </div>

              <div class="add-link-area">
                <button type="button" class="btn-add-link" @click="addHotLink">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19"/>
                    <line x1="5" y1="12" x2="19" y2="12"/>
                  </svg>
                  添加链接
                </button>
              </div>

              <div class="form-group" style="margin-top: 20px; margin-bottom: 0;">
                <button type="submit" class="btn btn-primary btn-block">
                  <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/>
                    <polyline points="17 21 17 13 7 13 7 21"/>
                    <polyline points="7 3 7 8 15 8"/>
                  </svg>
                  保存热点事件
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div class="tab-panel" v-show="activeTab === 'literature'">
        <div class="card">
          <div class="card-header">
            <span class="header-dot dot-doc"></span>
            <h2>文献及作者信息录入</h2>
            <span class="badge">合并提交</span>
          </div>
          <div class="card-body">
            <form @submit.prevent="submitLiterature" id="form-literature">
              <div class="form-group">
                <label class="form-label">标题 / 类型 / 年份 <span class="required-star">*</span></label>
                <div class="form-row">
                  <div class="form-col" style="flex: 2;">
                    <input type="text" v-model="literatureForm.title" placeholder="文献标题" required maxlength="300" />
                  </div>
                  <div class="form-col" style="flex: 1;">
                    <select v-model="literatureForm.docType" required>
                      <option value="" disabled>-- 文献类型 --</option>
                      <option value="期刊论文">期刊论文 [J]</option>
                      <option value="会议论文">会议论文 [C]</option>
                      <option value="学位论文">学位论文 [D]</option>
                      <option value="图书">图书 [M]</option>
                      <option value="专利">专利 [P]</option>
                      <option value="标准">标准 [S]</option>
                      <option value="报告">报告 [R]</option>
                      <option value="其他">其他</option>
                    </select>
                  </div>
                  <div class="form-col" style="flex: 0.8;">
                    <select v-model="literatureForm.publishYear" required>
                      <option value="" disabled>-- 年份 --</option>
                      <option v-for="y in yearOptions" :key="y" :value="y">{{ y }}</option>
                    </select>
                  </div>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="lit-source">来源</label>
                <input type="text" id="lit-source" v-model="literatureForm.source" placeholder="例如：某期刊名称 / 某出版社" maxlength="200" />
              </div>
              <div class="form-group">
                <label class="form-label" for="lit-channel">渠道</label>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <input type="text" id="lit-channel" v-model="literatureForm.channel" placeholder="请输入渠道信息" maxlength="200" style="flex: 1;" />
                  <span class="channel-hint">
                    <span class="dot-indicator"></span> 分润
                  </span>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="lit-keywords">关键词</label>
                <input type="text" id="lit-keywords" v-model="literatureForm.keywords" placeholder="多个关键词请用逗号分隔" maxlength="300" />
              </div>
              <div class="form-group">
                <label class="form-label" for="lit-theme">主题</label>
                <input type="text" id="lit-theme" v-model="literatureForm.theme" placeholder="请输入研究主题" maxlength="200" />
              </div>
              <div class="form-group">
                <label class="form-label" for="lit-discipline">学科</label>
                <input type="text" id="lit-discipline" v-model="literatureForm.discipline" placeholder="例如：计算机科学、经济学" maxlength="200" />
              </div>
              <div class="form-group">
                <label class="form-label" for="lit-abstract">摘要</label>
                <textarea id="lit-abstract" v-model="literatureForm.abstract" placeholder="请输入文献摘要..." rows="4" maxlength="5000"></textarea>
              </div>

              <div class="section-divider">
                <svg class="divider-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4-4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 00-3-3.87"/>
                  <path d="M16 3.13a4 4 0 010 7.75"/>
                </svg>
                <span>作者相关信息</span>
              </div>

              <div v-for="(author, index) in authorList" :key="author.uid" class="author-row">
                <span class="row-number">作者 {{ index + 1 }}</span>
                <div class="author-col">
                  <div class="author-col-label">姓名</div>
                  <input type="text" v-model="author.name" placeholder="作者姓名" maxlength="100" />
                </div>
                <div class="author-col">
                  <div class="author-col-label">机构</div>
                  <input type="text" v-model="author.institution" placeholder="所属机构" maxlength="200" />
                </div>
                <div class="author-col">
                  <div class="author-col-label">省份</div>
                  <select v-model="author.province" style="width:100%;padding:8px 10px;font-size:13px;background:#fff;border:1.5px solid #e4e7ed;border-radius:5px;">
                    <option value="">-- 请选择 --</option>
                    <option v-for="p in provinceOptions" :key="p" :value="p">{{ p }}</option>
                  </select>
                </div>
                <div class="delete-col">
                  <button type="button" class="btn-delete-row" @click="removeAuthor(index)"
                    :disabled="authorList.length <= 1"
                    :style="authorList.length <= 1 ? { opacity: 0.35, cursor: 'not-allowed', pointerEvents: 'none' } : {}"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                      <path d="M10 11v6"/>
                      <path d="M14 11v6"/>
                    </svg>
                  </button>
                </div>
              </div>

              <div class="add-author-area">
                <button type="button" class="btn-add-author" @click="addAuthor">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19"/>
                    <line x1="5" y1="12" x2="19" y2="12"/>
                  </svg>
                  动态添加作者行
                </button>
              </div>

              <div style="margin-top: 20px;">
                <button type="submit" class="btn btn-primary btn-block">
                  <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/>
                    <polyline points="17 21 17 13 7 13 7 21"/>
                    <polyline points="7 3 7 8 15 8"/>
                  </svg>
                  保存文献及作者
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { submitPaper } from '@/api'

const activeTab = ref('hot')

const toasts = ref([])
let toastIdCounter = 0

const showToast = (message, type = 'success') => {
  const id = ++toastIdCounter
  const iconMap = { success: '&#10003;', error: '&#10007;' }
  const toast = { id, message, type, icon: iconMap[type] || iconMap.success }
  toasts.value.push(toast)
  setTimeout(() => {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }, 2600)
}

const hotEventForm = reactive({
  title: '',
  date: '',
  domain: '',
  heatLevel: '',
  heatIndex: null,
  description: ''
})

let hotLinkUidCounter = 0
const createHotLink = (url = '', title = '') => ({
  uid: ++hotLinkUidCounter,
  url,
  title
})

const hotLinkList = ref([createHotLink()])

const addHotLink = () => hotLinkList.value.push(createHotLink())
const removeHotLink = (index) => {
  if (hotLinkList.value.length <= 1) return showToast('至少保留一个链接', 'error')
  hotLinkList.value.splice(index, 1)
}

const submitHotEvent = () => {
  if (!hotEventForm.title.trim()) return showToast('请输入热点事件标题', 'error')
  if (!hotEventForm.date) return showToast('请选择日期', 'error')
  if (!hotEventForm.domain) return showToast('请选择领域', 'error')
  const heatVal = Number(hotEventForm.heatIndex)
  if (isNaN(heatVal) || heatVal < 0 || heatVal > 100) return showToast('热度指数需在 0-100 之间', 'error')
  if (!hotEventForm.description.trim()) return showToast('请输入描述信息', 'error')

  const validLinks = hotLinkList.value.filter(l => l.url.trim() !== '')

  const payload = {
    title: hotEventForm.title.trim(),
    date: hotEventForm.date,
    domain: hotEventForm.domain,
    heatLevel: hotEventForm.heatLevel,
    heatIndex: heatVal,
    description: hotEventForm.description.trim(),
    relatedLinks: validLinks.map(l => ({
      url: l.url.trim(),
      title: l.title.trim()
    }))
  }
  console.log('🔥 [热点事件提交]', JSON.stringify(payload, null, 2))

  setTimeout(() => {
    showToast('热点事件保存成功！', 'success')
    Object.assign(hotEventForm, { title: '', date: '', domain: '', heatLevel: '', heatIndex: null, description: '' })
    hotLinkUidCounter = 0
    hotLinkList.value = [createHotLink()]
  }, 400)
}

const literatureForm = reactive({
  title: '',
  docType: '',
  publishYear: '',
  source: '',
  channel: '',
  keywords: '',
  theme: '',
  discipline: '',
  abstract: ''
})

const currentYear = new Date().getFullYear()
const yearOptions = computed(() => {
  const years = []
  for (let y = currentYear; y >= currentYear - 60; y--) years.push(y)
  return years
})

const provinceOptions = [
  '北京', '天津', '上海', '重庆', '河北', '山西', '辽宁', '吉林', '黑龙江',
  '江苏', '浙江', '安徽', '福建', '江西', '山东', '河南', '湖北', '湖南',
  '广东', '海南', '四川', '贵州', '云南', '陕西', '甘肃', '青海', '台湾',
  '内蒙古', '广西', '西藏', '宁夏', '新疆', '香港', '澳门'
]

let authorUidCounter = 0
const createAuthor = (name = '', institution = '', province = '') => ({
  uid: ++authorUidCounter,
  name,
  institution,
  province
})

const authorList = ref([createAuthor()])

const addAuthor = () => authorList.value.push(createAuthor())
const removeAuthor = (index) => {
  if (authorList.value.length <= 1) return showToast('至少保留一行作者信息', 'error')
  authorList.value.splice(index, 1)
}

const submitLiterature = async () => {
  if (!literatureForm.title.trim()) return showToast('请输入文献标题', 'error')
  if (!literatureForm.docType) return showToast('请选择文献类型', 'error')
  if (!literatureForm.publishYear) return showToast('请选择发表年份', 'error')

  const validAuthors = authorList.value.filter(a => a.name.trim() !== '')
  if (validAuthors.length === 0) return showToast('请至少填写一位作者姓名', 'error')

  try {
    const payload = {
      paper: {
        title: literatureForm.title.trim(),
        paper_type: literatureForm.docType,
        publish_year: Number(literatureForm.publishYear),
        source_db: literatureForm.source.trim(),
        channel: literatureForm.channel.trim(),
        subject: literatureForm.theme.trim(),
        discipline: literatureForm.discipline.trim(),
        abstract_text: literatureForm.abstract.trim()
      },
      authors: validAuthors.map(a => ({
        author_name: a.name.trim(),
        institution: a.institution.trim(),
        province: a.province
      }))
    }

    await submitPaper(payload)

    showToast('文献及作者信息保存成功！', 'success')
    Object.assign(literatureForm, {
      title: '', docType: '', publishYear: '', source: '', channel: '',
      keywords: '', theme: '', discipline: '', abstract: ''
    })
    authorUidCounter = 0
    authorList.value = [createAuthor()]
  } catch (error) {
    showToast(error.message || '保存失败，请重试', 'error')
  }
}
</script>

<style scoped>
:root {
  --bg: #f0f2f5;
  --card-bg: #ffffff;
  --primary: #4f6ef7;
  --primary-hover: #3b57d9;
  --primary-light: #eef1fe;
  --border: #e4e7ed;
  --border-light: #f0f2f5;
  --text: #2c3e50;
  --text-secondary: #606266;
  --text-muted: #909399;
  --text-placeholder: #c0c4cc;
  --danger: #f56c6c;
  --danger-hover: #e04545;
  --danger-bg: #fef0f0;
  --success: #67c23a;
  --warning: #e6a23c;
  --radius-sm: 6px;
  --radius: 8px;
  --radius-lg: 12px;
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.06);
  --shadow: 0 2px 8px rgba(0, 0, 0, 0.06), 0 1px 4px rgba(0, 0, 0, 0.04);
  --shadow-md: 0 4px 16px rgba(0, 0, 0, 0.08), 0 2px 6px rgba(0, 0, 0, 0.04);
  --transition: 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.data-entry-container {
  padding: 20px;
}

.tabs-nav {
  display: flex;
  gap: 0;
  border-bottom: 2px solid var(--border-light);
  margin-bottom: 18px;
  position: relative;
  padding: 0 4px;
}

.tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 13px 22px;
  font-size: 14.5px;
  font-weight: 500;
  color: var(--text-muted);
  background: transparent;
  border: none;
  border-bottom: 3px solid transparent;
  cursor: pointer;
  transition: all var(--transition);
  margin-bottom: -2px;
  font-family: inherit;
  letter-spacing: 0.15px;
  white-space: nowrap;
  user-select: none;
}

.tab-btn:hover:not(.active) {
  color: var(--text-secondary);
  border-bottom-color: #d5dae3;
  background: rgba(79, 110, 247, 0.02);
}

.tab-btn.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
  font-weight: 600;
}

.tab-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
  transition: box-shadow var(--transition);
}

.tab-dot.dot-hot {
  background: #f56c6c;
  box-shadow: 0 0 0 3px rgba(245, 108, 108, 0.15);
}

.tab-dot.dot-doc {
  background: #4f6ef7;
  box-shadow: 0 0 0 3px rgba(79, 110, 247, 0.15);
}

.tab-btn.active .tab-dot.dot-hot {
  box-shadow: 0 0 0 5px rgba(245, 108, 108, 0.22);
}

.tab-btn.active .tab-dot.dot-doc {
  box-shadow: 0 0 0 5px rgba(79, 110, 247, 0.22);
}

.tab-btn .badge {
  font-size: 10.5px;
  background: var(--primary-light);
  color: var(--primary);
  padding: 2px 8px;
  border-radius: 20px;
  font-weight: 500;
  letter-spacing: 0.2px;
  transition: all var(--transition);
}

.tab-btn.active .badge {
  background: var(--primary);
  color: #fff;
}

.tabs-content {
  position: relative;
}

.tab-panel {
  animation: fadeSlideIn 0.28s ease-out;
}

@keyframes fadeSlideIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.card {
  background: var(--card-bg);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
  border: 1px solid var(--border);
  overflow: hidden;
  transition: box-shadow var(--transition);
}

.card:hover {
  box-shadow: var(--shadow-md);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 18px 22px;
  border-bottom: 1px solid var(--border-light);
  background: #fafbfc;
}

.card-header .header-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
}

.card-header .header-dot.dot-hot {
  background: #f56c6c;
  box-shadow: 0 0 0 4px rgba(245, 108, 108, 0.15);
}

.card-header .header-dot.dot-doc {
  background: #4f6ef7;
  box-shadow: 0 0 0 4px rgba(79, 110, 247, 0.15);
}

.card-header h2 {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
  letter-spacing: -0.2px;
}

.card-header .badge {
  font-size: 11px;
  background: var(--primary-light);
  color: var(--primary);
  padding: 3px 10px;
  border-radius: 20px;
  font-weight: 500;
  letter-spacing: 0.2px;
}

.card-body {
  padding: 20px 22px 22px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group:last-child {
  margin-bottom: 0;
}

.form-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 6px;
  letter-spacing: 0.1px;
}

.form-label .required-star {
  color: #f56c6c;
  margin-left: 2px;
  font-weight: 700;
}

.form-row {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.form-row .form-col {
  flex: 1;
  min-width: 0;
}

input[type="text"],
input[type="date"],
input[type="number"],
select,
textarea {
  width: 100%;
  padding: 10px 13px;
  font-size: 14px;
  font-family: inherit;
  color: var(--text);
  background: #f9fafb;
  border: 1.5px solid var(--border);
  border-radius: var(--radius-sm);
  outline: none;
  transition: all var(--transition);
  resize: vertical;
}

input[type="text"]:hover,
input[type="date"]:hover,
input[type="number"]:hover,
select:hover,
textarea:hover {
  border-color: #c5cad4;
  background: #fdfefe;
}

input[type="text"]:focus,
input[type="date"]:focus,
input[type="number"]:focus,
select:focus,
textarea:focus {
  border-color: var(--primary);
  background: #fff;
  box-shadow: 0 0 0 3px rgba(79, 110, 247, 0.08);
}

input::placeholder,
textarea::placeholder {
  color: var(--text-placeholder);
  font-size: 13px;
}

textarea {
  min-height: 90px;
  line-height: 1.7;
}

select {
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23909399' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 36px;
}

input[type="date"] {
  position: relative;
  padding-right: 12px;
  color-scheme: light;
  cursor: pointer;
}

input[type="date"]::-webkit-calendar-picker-indicator {
  cursor: pointer;
  opacity: 0.65;
  transition: opacity var(--transition);
  padding: 4px;
}

input[type="date"]::-webkit-calendar-picker-indicator:hover {
  opacity: 1;
}

.input-with-suffix {
  position: relative;
  display: flex;
  align-items: center;
}

.input-with-suffix input {
  flex: 1;
  padding-right: 56px;
}

.input-with-suffix .suffix-text {
  position: absolute;
  right: 14px;
  font-size: 12px;
  color: var(--text-muted);
  pointer-events: none;
  font-weight: 500;
  letter-spacing: 0.2px;
}

.channel-hint {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--text-muted);
  white-space: nowrap;
  font-weight: 500;
  margin-left: 4px;
}

.channel-hint .dot-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #67c23a;
  flex-shrink: 0;
  box-shadow: 0 0 0 3px rgba(103, 194, 58, 0.18);
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 600;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--transition);
  letter-spacing: 0.2px;
  white-space: nowrap;
  user-select: none;
}

.btn:active {
  transform: scale(0.97);
}

.btn-primary {
  background: var(--primary);
  color: #fff;
  box-shadow: 0 2px 8px rgba(79, 110, 247, 0.3);
}

.btn-primary:hover {
  background: var(--primary-hover);
  box-shadow: 0 4px 14px rgba(79, 110, 247, 0.4);
}

.btn-block {
  width: 100%;
  justify-content: center;
  padding: 12px 20px;
  font-size: 15px;
  border-radius: var(--radius);
}

.btn .btn-icon {
  width: 16px;
  height: 16px;
}

.section-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 22px 0 16px;
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.2px;
}

.section-divider::before,
.section-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border);
}

.section-divider::before {
  max-width: 30px;
}

.section-divider .divider-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: var(--primary);
}

.author-row {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  margin-bottom: 10px;
  background: #fafbfc;
  border-radius: var(--radius-sm);
  padding: 12px 14px;
  border: 1px solid var(--border-light);
  transition: all var(--transition);
  position: relative;
}

.author-row:hover {
  background: #f8f9fb;
  border-color: #d5dae3;
}

.author-row .author-col {
  flex: 1;
  min-width: 0;
}

.author-row .author-col-label {
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 500;
  margin-bottom: 3px;
  letter-spacing: 0.3px;
}

.author-row .author-col input {
  width: 100%;
  padding: 8px 10px;
  font-size: 13px;
  background: #fff;
  border: 1.5px solid var(--border);
  border-radius: 5px;
  outline: none;
  transition: all var(--transition);
}

.author-row .author-col input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(79, 110, 247, 0.06);
}

.author-row .delete-col {
  flex: 0 0 auto;
  display: flex;
  align-items: flex-end;
  align-self: stretch;
}

.author-row .delete-col .btn-delete-row {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid transparent;
  background: #fff;
  color: #c0c4cc;
  cursor: pointer;
  transition: all var(--transition);
  flex-shrink: 0;
}

.author-row .delete-col .btn-delete-row:hover {
  color: var(--danger);
  background: var(--danger-bg);
  border-color: #fbc4c4;
}

.author-row .delete-col .btn-delete-row svg {
  width: 14px;
  height: 14px;
}

.link-row {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  margin-bottom: 10px;
  background: #fafbfc;
  border-radius: var(--radius-sm);
  padding: 12px 14px;
  border: 1px solid var(--border-light);
  transition: all var(--transition);
  position: relative;
}

.link-row:hover {
  background: #f8f9fb;
  border-color: #d5dae3;
}

.link-row .link-col {
  flex: 1;
  min-width: 0;
}

.link-row .link-col-label {
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 500;
  margin-bottom: 3px;
  letter-spacing: 0.3px;
}

.link-row .link-col input {
  width: 100%;
  padding: 8px 10px;
  font-size: 13px;
  background: #fff;
  border: 1.5px solid var(--border);
  border-radius: 5px;
  outline: none;
  transition: all var(--transition);
}

.link-row .link-col input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(79, 110, 247, 0.06);
}

.link-row .link-col input::placeholder {
  color: var(--text-placeholder);
  font-size: 12px;
}

.link-row .delete-col {
  flex: 0 0 auto;
  display: flex;
  align-items: flex-end;
  align-self: stretch;
}

.link-row .delete-col .btn-delete-row {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid transparent;
  background: #fff;
  color: #c0c4cc;
  cursor: pointer;
  transition: all var(--transition);
  flex-shrink: 0;
}

.link-row .delete-col .btn-delete-row:hover {
  color: var(--danger);
  background: var(--danger-bg);
  border-color: #fbc4c4;
}

.link-row .delete-col .btn-delete-row svg {
  width: 14px;
  height: 14px;
}

.link-row .row-number {
  position: absolute;
  top: -10px;
  left: 14px;
  font-size: 10px;
  color: var(--text-muted);
  background: #fff;
  padding: 2px 8px;
  border-radius: 10px;
  border: 1px solid var(--border-light);
  font-weight: 500;
  letter-spacing: 0.5px;
}

.add-link-area {
  margin-top: 6px;
  padding-top: 4px;
}

.btn-add-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 18px;
  font-size: 13px;
  font-weight: 500;
  background: #fff;
  color: var(--primary);
  border: 1.5px dashed #bcc4d8;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--transition);
  letter-spacing: 0.2px;
}

.btn-add-link:hover {
  border-color: var(--primary);
  background: var(--primary-light);
  border-style: solid;
}

.btn-add-link svg {
  width: 15px;
  height: 15px;
}

.author-row .row-number {
  position: absolute;
  top: -10px;
  left: 14px;
  font-size: 10px;
  color: var(--text-muted);
  background: #fff;
  padding: 2px 8px;
  border-radius: 10px;
  border: 1px solid var(--border-light);
  font-weight: 500;
  letter-spacing: 0.5px;
}

.add-author-area {
  margin-top: 6px;
  padding-top: 4px;
}

.btn-add-author {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 18px;
  font-size: 13px;
  font-weight: 500;
  background: #fff;
  color: var(--primary);
  border: 1.5px dashed #bcc4d8;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--transition);
  letter-spacing: 0.2px;
}

.btn-add-author:hover {
  border-color: var(--primary);
  background: var(--primary-light);
  border-style: solid;
}

.btn-add-author svg {
  width: 15px;
  height: 15px;
}

.toast-overlay {
  position: fixed;
  top: 28px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.toast {
  padding: 12px 24px;
  border-radius: var(--radius);
  font-size: 14px;
  font-weight: 500;
  color: #fff;
  letter-spacing: 0.3px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
  animation: toastIn 0.35s cubic-bezier(0.22, 0.61, 0.36, 1), toastOut 0.3s 2.2s cubic-bezier(0.55, 0, 1, 0.45) forwards;
  display: flex;
  align-items: center;
  gap: 8px;
}

.toast.success {
  background: #52b788;
}

.toast.error {
  background: #e07c6e;
}

@keyframes toastIn {
  from { opacity: 0; transform: translateY(-16px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes toastOut {
  from { opacity: 1; transform: translateY(0); }
  to { opacity: 0; transform: translateY(-12px); }
}

@media (max-width: 768px) {
  .data-entry-container {
    padding: 14px 10px;
  }
  .tabs-nav {
    padding: 0;
    margin-bottom: 12px;
  }
  .tab-btn {
    padding: 11px 14px;
    font-size: 13px;
    gap: 5px;
    flex: 1;
    justify-content: center;
  }
  .tab-btn .badge {
    display: none;
  }
  .card-header {
    padding: 14px 14px;
  }
  .card-header h2 {
    font-size: 14px;
  }
  .card-body {
    padding: 14px 12px 16px;
  }
  .form-row {
    flex-wrap: wrap;
    gap: 8px;
  }
  .form-row .form-col {
    flex: 1 1 100%;
  }
  .author-row {
    flex-wrap: wrap;
    gap: 8px;
    padding: 10px 10px;
  }
  .author-row .author-col {
    flex: 1 1 100%;
  }
  .author-row .delete-col {
    position: absolute;
    top: 8px;
    right: 10px;
    align-self: auto;
    padding: 0;
  }
  .author-row .row-number {
    top: -9px;
    left: 10px;
    font-size: 9px;
  }
  .btn-block {
    font-size: 14px;
    padding: 11px 14px;
  }
  .section-divider {
    margin: 16px 0 12px;
    font-size: 12px;
  }
  .btn-add-author {
    width: 100%;
    justify-content: center;
    padding: 10px 14px;
    font-size: 12px;
  }
  .tab-btn .tab-dot {
    width: 6px;
    height: 6px;
  }
}

@media (max-width: 480px) {
  .tab-btn {
    padding: 10px 10px;
    font-size: 12px;
  }
  .card-header h2 {
    font-size: 13px;
  }
  .card-header .badge {
    font-size: 10px;
    padding: 2px 7px;
  }
  input[type="text"],
  input[type="date"],
  input[type="number"],
  select,
  textarea {
    font-size: 13px;
    padding: 9px 10px;
  }
  .author-row .author-col input {
    font-size: 12px;
    padding: 7px 8px;
  }
}
</style>