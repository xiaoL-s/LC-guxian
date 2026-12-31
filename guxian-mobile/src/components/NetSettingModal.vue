<template>
  <Teleport to="body">
    <transition name="sheet">
      <div v-if="open" class="ns-mask" @click.self="emit('close')">
        <div class="ns-panel sheet-panel" role="dialog" aria-modal="true" aria-label="网络设置">
          <div class="ns-handle" aria-hidden="true"></div>
          <div class="ns-title">网络设置</div>
          <div class="ns-desc">
            默认留空即可：手机打开本网页时，会自动把请求转发到服务器。<br />
            只有需要直连电脑（手机与电脑在同一个 WiFi）时，才填写电脑的 IP 和端口。
          </div>
          <div class="ns-label">电脑地址</div>
          <input
            v-model.trim="addr"
            class="ns-input"
            type="url"
            inputmode="url"
            autocapitalize="off"
            autocomplete="off"
            spellcheck="false"
            placeholder="例如 192.168.11.112:8086"
            @keyup.enter="save"
          />
          <div class="ns-hint">
            留空并保存 = 使用默认地址；当前生效：<span class="ns-current">{{ currentBase }}</span>
          </div>
          <div class="ns-actions">
            <button class="ns-btn ghost" type="button" @click="resetDefault">恢复默认</button>
            <button class="ns-btn primary" type="button" @click="save">保存</button>
          </div>
          <button class="ns-cancel" type="button" @click="emit('close')">取消</button>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { getApiBase, getCustomBase, saveCustomBase } from '@/utils/request'
import { toastError, toastSuccess } from '@/utils/toast'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const addr = ref('')
const currentBase = ref(getApiBase())

watch(
  () => props.open,
  (v) => {
    if (!v) return
    addr.value = getCustomBase().replace(/^https?:\/\//i, '')
    currentBase.value = getApiBase()
  }
)

function save(): void {
  const res = saveCustomBase(addr.value)
  if (!res.ok) {
    toastError(res.message || '地址格式不正确')
    return
  }
  currentBase.value = getApiBase()
  toastSuccess('已保存')
  emit('close')
}

function resetDefault(): void {
  saveCustomBase('')
  addr.value = ''
  currentBase.value = getApiBase()
  toastSuccess('已恢复默认地址')
  emit('close')
}
</script>

<style scoped>
.ns-mask {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(15, 23, 35, 0.45);
}

.ns-panel {
  width: 100%;
  max-width: 34rem;
  max-height: 92dvh;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 0.5rem 1.25rem calc(var(--safe-bottom) + 1rem);
  border-radius: 1.25rem 1.25rem 0 0;
  background: #fff;
  box-shadow: 0 -0.5rem 1.5rem rgba(0, 0, 0, 0.12);
}

.ns-handle {
  width: 2.25rem;
  height: 0.25rem;
  margin: 0.125rem auto 0.75rem;
  border-radius: 999px;
  background: #dfe4ea;
}

.ns-title {
  font-size: 1.0625rem;
  font-weight: 600;
  color: var(--text);
}

.ns-desc {
  margin-top: 0.5rem;
  font-size: 0.8125rem;
  line-height: 1.7;
  color: var(--muted);
}

.ns-label {
  margin-top: 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-2);
}

.ns-input {
  display: block;
  width: 100%;
  min-height: max(3rem, 44px);
  margin-top: 0.5rem;
  padding: 0.75rem 1rem;
  border-radius: 0.875rem;
  background: #f5f7fa;
  font-size: 16px;
  color: var(--text);
}

.ns-input:focus {
  box-shadow: 0 0 0 2px rgba(25, 137, 250, 0.28);
  background: #fff;
}

.ns-hint {
  margin-top: 0.5rem;
  font-size: 0.75rem;
  line-height: 1.6;
  color: var(--muted);
  word-break: break-all;
}

.ns-current {
  color: var(--primary);
}

.ns-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1.125rem;
}

.ns-btn {
  flex: 1;
  min-height: max(2.875rem, 44px);
  border-radius: 999px;
  font-size: 0.9375rem;
  font-weight: 600;
  transition: opacity 0.15s ease;
}

.ns-btn:active {
  opacity: 0.8;
}

.ns-btn.ghost {
  background: #f2f5f9;
  color: var(--text-2);
}

.ns-btn.primary {
  background: var(--primary-grad);
  color: #fff;
}

.ns-cancel {
  display: block;
  width: 100%;
  min-height: 2.5rem;
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: var(--muted);
}
</style>
