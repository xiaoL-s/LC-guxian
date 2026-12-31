<template>
  <div class="gx-page">
    <NavBar title="生产" to="/home" />
    <main class="page-body">
      <button class="produce-card card" type="button" @click="router.push('/suborder')">
        <span class="p-icon orange">子</span>
        <span class="p-text">
          <span class="p-title">子单生产</span>
          <span class="p-desc">选择工序 · 扫码 · 报工计件</span>
        </span>
        <span class="p-arrow" aria-hidden="true">›</span>
      </button>

      <button class="produce-card card" type="button" @click="router.push('/income')">
        <span class="p-icon green">收</span>
        <span class="p-text">
          <span class="p-title">我的收入</span>
          <span class="p-desc">今日 · 昨日 · 本月 · 上月数量</span>
        </span>
        <span class="p-arrow" aria-hidden="true">›</span>
      </button>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import NavBar from '@/components/NavBar.vue'

const router = useRouter()
</script>

<style scoped>
.produce-card {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 1.25rem 1.125rem;
  margin-bottom: 0.9rem;
  text-align: left;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.produce-card:active {
  transform: scale(0.99);
  box-shadow: 0 0.25rem 0.75rem rgba(15, 40, 80, 0.08);
}

.p-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 3rem;
  height: 3rem;
  border-radius: 0.875rem;
  font-size: 1.25rem;
  font-weight: 700;
}

.p-icon.orange {
  background: var(--warning-soft);
  color: var(--warning);
}

.p-icon.green {
  background: var(--success-soft);
  color: var(--success);
}

.p-text {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  margin-left: 0.875rem;
}

.p-title {
  font-size: 1.0625rem;
  font-weight: 600;
  color: var(--text);
}

.p-desc {
  margin-top: 0.2rem;
  font-size: 0.8125rem;
  color: var(--muted);
}

.p-arrow {
  margin-left: 0.5rem;
  font-size: 1.5rem;
  line-height: 1;
  color: #c6ccd4;
}
</style>
