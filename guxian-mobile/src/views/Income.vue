<template>
  <div class="gx-page">
    <NavBar title="我的收入" to="/produce" />
    <main class="page-body">
      <section class="user-card">
        <div class="avatar" aria-hidden="true">{{ avatarText }}</div>
        <div class="user-info">
          <div class="user-name">{{ user?.realName || '—' }}</div>
          <div class="user-post">{{ user?.postType || '计件工人' }}</div>
        </div>
      </section>

      <!-- 统计卡片 -->
      <section v-if="!loading && items.length" class="stat-list">
        <div v-for="it in items" :key="it.label" class="stat-card card">
          <div class="stat-label">{{ it.label }}</div>
          <div class="stat-wage">¥{{ it.wageText }}</div>
          <div class="stat-num-row">
            <span class="stat-qty">合格 {{ it.qualifiedNum || 0 }} 件</span>
            <span v-if="it.badNum" class="stat-bad">不良 {{ it.badNum }} 件</span>
          </div>
        </div>
      </section>

      <!-- 出错提示 -->
      <div v-else-if="!loading && errMsg" class="empty err">{{ errMsg }}</div>
      <!-- 无数据 -->
      <div v-else-if="!loading" class="empty">暂无报工数据，快去扫码报工吧</div>
      <div v-else class="empty">加载中...</div>

      <!-- 手动刷新 -->
      <button class="refresh-btn" :class="{ loading }" type="button" :disabled="loading" @click="load">
        {{ loading ? '加载中...' : '重新加载' }}
      </button>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { errMsg as toMsg, request } from '@/utils/request'
import type { IncomeData, IncomeItem } from '@/types'

interface IncomeRow extends IncomeItem {
  wageText: string
}

const user = ref<Pick<IncomeData, 'realName' | 'postType'> | null>(null)
const items = ref<IncomeRow[]>([])
const loading = ref(true)
const errMsg = ref('')

const avatarText = computed(() => {
  const n = (user.value?.realName || '工').trim()
  return n ? n.slice(0, 1) : '工'
})

function fmtMoney(v: unknown): string {
  if (v === null || v === undefined || v === '') return '0.00'
  const n = Number(v)
  return Number.isFinite(n) ? n.toFixed(2) : '0.00'
}

async function load(): Promise<void> {
  loading.value = true
  errMsg.value = ''
  try {
    const data = await request<IncomeData>('/mini/work/income')
    const list = ((data && data.items) || []).map((it) => ({
      ...it,
      wageText: fmtMoney(it.pieceWage)
    }))
    user.value = data || { realName: '', postType: '' }
    items.value = list
  } catch (e) {
    items.value = []
    errMsg.value = toMsg(e, '加载失败，请检查网络或重新登录')
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.stat-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.stat-card {
  padding: 1rem 0.9375rem;
}

.stat-label {
  font-size: 0.8125rem;
  color: var(--muted);
}

.stat-wage {
  margin-top: 0.3rem;
  font-size: 1.625rem;
  font-weight: 700;
  color: #e64340;
  line-height: 1.25;
  word-break: break-all;
}

.stat-num-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.6rem;
  margin-top: 0.35rem;
}

.stat-qty {
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--text);
}

.stat-bad {
  font-size: 0.6875rem;
  color: var(--danger);
}

.empty {
  padding: 2.5rem 0;
  text-align: center;
  font-size: 0.875rem;
  color: var(--muted);
}

.empty.err {
  padding: 1.5rem 0 0.75rem;
  color: var(--danger);
  line-height: 1.6;
}

.refresh-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: max(2.875rem, 44px);
  margin-top: 1rem;
  border-radius: 999px;
  background: var(--primary-grad);
  color: #fff;
  font-size: 0.9375rem;
  font-weight: 600;
  box-shadow: 0 0.5rem 1.25rem rgba(25, 137, 250, 0.22);
}

.refresh-btn:active:not(:disabled) {
  opacity: 0.9;
}

.refresh-btn.loading {
  background: #9ad0fa;
  box-shadow: none;
}

@media (max-width: 330px) {
  .stat-wage {
    font-size: 1.375rem;
  }
}
</style>
