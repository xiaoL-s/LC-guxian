<template>
  <div class="gx-page">
    <header class="home-head">
      <div class="home-brand">固贤纱窗厂</div>
      <div class="home-sub">工人端</div>
    </header>

    <main class="page-body">
      <section class="user-card">
        <div class="avatar" aria-hidden="true">{{ avatarText }}</div>
        <div class="user-info">
          <div class="user-name">{{ user?.realName || '工人' }}</div>
          <div class="user-post">{{ user?.postType || '计件工人' }}</div>
        </div>
      </section>

      <nav class="menu-list card" aria-label="主菜单">
        <button class="menu-item" type="button" @click="router.push('/produce')">
          <span class="menu-icon">生</span>
          <span class="menu-text">
            <span class="menu-title">生产</span>
            <span class="menu-desc">扫码报工 · 我的收入</span>
          </span>
          <span class="menu-arrow" aria-hidden="true">›</span>
        </button>

        <button class="menu-item" type="button" @click="netOpen = true">
          <span class="menu-icon">⚙</span>
          <span class="menu-text">
            <span class="menu-title">网络设置</span>
            <span class="menu-desc">换WiFi后修改电脑IP · 当前：{{ baseLabel }}</span>
          </span>
          <span class="menu-arrow" aria-hidden="true">›</span>
        </button>

        <button class="menu-item" type="button" @click="logout">
          <span class="menu-icon logout">退</span>
          <span class="menu-text">
            <span class="menu-title">登出</span>
            <span class="menu-desc">退出当前账号</span>
          </span>
          <span class="menu-arrow" aria-hidden="true">›</span>
        </button>
      </nav>

      <div class="home-foot">固贤纱窗厂 · 工人计件系统</div>
    </main>

    <NetSettingModal :open="netOpen" @close="onNetClose" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import NetSettingModal from '@/components/NetSettingModal.vue'
import { clearSession, getApiBase, getUser } from '@/utils/request'
import { confirmBox } from '@/utils/confirm'
import { toastInfo } from '@/utils/toast'

const router = useRouter()
const user = ref(getUser())
const netOpen = ref(false)
const baseVersion = ref(0)

const avatarText = computed(() => {
  const n = (user.value?.realName || '工').trim()
  return n ? n.slice(0, 1) : '工'
})

const baseLabel = computed(() => {
  void baseVersion.value
  const base = getApiBase()
  return base.startsWith('/') ? '默认（同源）' : base.replace(/^https?:\/\//i, '')
})

function onNetClose(): void {
  netOpen.value = false
  baseVersion.value++
}

async function logout(): Promise<void> {
  const ok = await confirmBox('确定退出登录吗？', { title: '提示', confirmText: '退出' })
  if (!ok) return
  clearSession()
  toastInfo('已退出登录')
  router.replace('/login')
}
</script>

<style scoped>
.home-head {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  padding: calc(var(--safe-top) + 0.875rem) 1rem 0.25rem;
}

.home-brand {
  font-size: 1.3125rem;
  font-weight: 700;
  color: var(--primary);
  letter-spacing: 0.03em;
}

.home-sub {
  font-size: 0.8125rem;
  color: var(--muted);
}

.home-foot {
  margin-top: 1.75rem;
  text-align: center;
  font-size: 0.75rem;
  color: #b6bec8;
  letter-spacing: 0.04em;
}
</style>
