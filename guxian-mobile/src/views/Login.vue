<template>
  <div class="login-page">
    <div class="decor-wrap" aria-hidden="true">
      <div class="decor decor-1"></div>
      <div class="decor decor-2"></div>
    </div>

    <div class="login-card">
      <div class="brand">
        <div class="brand-logo">固</div>
        <h1 class="brand-name">固贤纱窗厂</h1>
        <p class="brand-sub">工人计件扫码系统</p>
      </div>

      <form class="login-form" novalidate @submit.prevent="submit">
        <label class="field">
          <span class="field-label">员工姓名</span>
          <input
            v-model.trim="name"
            class="field-input"
            type="text"
            name="username"
            autocomplete="username"
            autocapitalize="off"
            spellcheck="false"
            enterkeyhint="next"
            placeholder="请输入姓名或登录账号"
          />
        </label>

        <label class="field">
          <span class="field-label">员工密码</span>
          <input
            v-model="password"
            class="field-input"
            type="password"
            name="password"
            autocomplete="current-password"
            enterkeyhint="go"
            placeholder="请输入密码"
          />
        </label>

        <button class="btn-primary login-btn" type="submit" :disabled="loading">
          <span v-if="loading" class="btn-spinner" aria-hidden="true"></span>
          {{ loading ? '登录中...' : '登 录' }}
        </button>
      </form>

      <button class="net-entry" type="button" @click="netOpen = true">
        <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
          <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8" />
          <path
            d="M19.4 15a1.7 1.7 0 00.34 1.87l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.7 1.7 0 00-1.87-.34 1.7 1.7 0 00-1.03 1.56V21a2 2 0 11-4 0v-.09A1.7 1.7 0 009 19.4a1.7 1.7 0 00-1.87.34l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.7 1.7 0 004.6 15a1.7 1.7 0 00-1.56-1.03H3a2 2 0 110-4h.09A1.7 1.7 0 004.6 9a1.7 1.7 0 00-.34-1.87l-.06-.06a2 2 0 112.83-2.83l.06.06A1.7 1.7 0 009 4.6a1.7 1.7 0 001.03-1.56V3a2 2 0 114 0v.09A1.7 1.7 0 0015 4.6a1.7 1.7 0 001.87-.34l.06-.06a2 2 0 112.83 2.83l-.06.06A1.7 1.7 0 0019.4 9a1.7 1.7 0 001.56 1.03H21a2 2 0 110 4h-.09A1.7 1.7 0 0019.4 15z"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span>网络设置（换WiFi后修改电脑IP）</span>
      </button>
    </div>

    <NetSettingModal :open="netOpen" @close="netOpen = false" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import NetSettingModal from '@/components/NetSettingModal.vue'
import { errMsg, request, setSession } from '@/utils/request'
import { toastError, toastInfo, toastSuccess } from '@/utils/toast'
import type { MiniUser } from '@/types'

const router = useRouter()

const name = ref('')
const password = ref('')
const loading = ref(false)
const netOpen = ref(false)

async function submit(): Promise<void> {
  if (loading.value) return
  if (!name.value) {
    toastInfo('请输入员工姓名')
    return
  }
  if (!password.value) {
    toastInfo('请输入员工密码')
    return
  }
  loading.value = true
  try {
    const data = await request<MiniUser>('/mini/auth/login', {
      method: 'POST',
      data: { name: name.value, password: password.value },
      auth: false
    })
    setSession(data)
    toastSuccess('欢迎 ' + (data.realName || ''))
    router.replace('/home')
  } catch (e) {
    toastError(errMsg(e, '登录失败'))
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  min-height: 100dvh;
  padding: calc(var(--safe-top) + 1.5rem) calc(1.25rem + var(--safe-right))
    calc(var(--safe-bottom) + 1.5rem) calc(1.25rem + var(--safe-left));
  background: linear-gradient(160deg, #1989fa 0%, #5ac8fa 58%, #d6f3ff 100%);
}

.decor-wrap {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.decor {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}

.decor-1 {
  top: -18%;
  right: -22%;
  width: 62vw;
  max-width: 20rem;
  aspect-ratio: 1;
  background: rgba(255, 255, 255, 0.16);
}

.decor-2 {
  bottom: -16%;
  left: -20%;
  width: 56vw;
  max-width: 18rem;
  aspect-ratio: 1;
  background: rgba(255, 255, 255, 0.18);
}

.login-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 23rem;
  padding: 2rem 1.5rem 1.75rem;
  border-radius: 1.5rem;
  background: #fff;
  box-shadow: 0 1rem 3rem rgba(25, 137, 250, 0.25);
}

.brand {
  text-align: center;
  margin-bottom: 1.5rem;
}

.brand-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3.25rem;
  height: 3.25rem;
  margin: 0 auto 0.75rem;
  border-radius: 1rem;
  background: var(--primary-grad);
  color: #fff;
  font-size: 1.5rem;
  font-weight: 700;
  box-shadow: 0 0.5rem 1.25rem rgba(25, 137, 250, 0.3);
}

.brand-name {
  font-size: 1.375rem;
  font-weight: 700;
  color: var(--primary);
  letter-spacing: 0.04em;
}

.brand-sub {
  margin-top: 0.25rem;
  font-size: 0.8125rem;
  color: var(--muted);
  letter-spacing: 0.04em;
}

.login-form {
  display: flex;
  flex-direction: column;
}

.field {
  display: block;
  margin-bottom: 1.05rem;
}

.field-label {
  display: block;
  margin-bottom: 0.4rem;
  font-size: 0.875rem;
  color: var(--text-2);
  font-weight: 500;
}

.field-input {
  display: block;
  width: 100%;
  min-height: max(3rem, 44px);
  padding: 0.75rem 1rem;
  border-radius: 0.875rem;
  background: #f5f7fa;
  font-size: 16px;
  color: var(--text);
  transition: box-shadow 0.15s ease, background 0.15s ease;
}

.field-input:focus {
  background: #fff;
  box-shadow: 0 0 0 2px rgba(25, 137, 250, 0.35);
}

.login-btn {
  margin-top: 0.5rem;
}

.net-entry {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  width: 100%;
  min-height: 2.75rem;
  margin-top: 1rem;
  padding: 0.5rem;
  font-size: 0.8125rem;
  color: var(--primary);
  border-radius: 0.875rem;
}

.net-entry:active {
  background: var(--primary-soft);
}

@media (max-height: 520px) {
  .login-page {
    align-items: flex-start;
  }
}
</style>
