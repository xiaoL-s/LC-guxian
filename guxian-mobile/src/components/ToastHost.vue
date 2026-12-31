<template>
  <Teleport to="body">
    <div class="toast-host" aria-live="polite" aria-atomic="false">
      <transition-group name="toast">
        <div v-for="t in toastState.list" :key="t.id" class="toast-item" :class="t.type">
          <span class="toast-icon" aria-hidden="true">{{ iconOf(t.type) }}</span>
          <span class="toast-text">{{ t.text }}</span>
        </div>
      </transition-group>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { toastState, type ToastType } from '@/utils/toast'

function iconOf(type: ToastType): string {
  if (type === 'success') return '✓'
  if (type === 'error') return '!'
  return 'i'
}
</script>

<style scoped>
.toast-host {
  position: fixed;
  top: calc(var(--safe-top) + 0.9rem);
  left: 0;
  right: 0;
  z-index: 3000;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 0 1rem;
  pointer-events: none;
}

.toast-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  max-width: min(88vw, 26rem);
  padding: 0.6rem 1rem;
  border-radius: 999px;
  background: rgba(30, 36, 46, 0.92);
  color: #fff;
  font-size: 0.875rem;
  line-height: 1.4;
  box-shadow: 0 0.375rem 1.25rem rgba(0, 0, 0, 0.18);
  word-break: break-word;
}

.toast-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 1.125rem;
  height: 1.125rem;
  border-radius: 50%;
  font-size: 0.75rem;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.22);
}

.toast-item.success .toast-icon {
  background: #07c160;
}

.toast-item.error .toast-icon {
  background: #fa5151;
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-0.5rem) scale(0.96);
}
</style>
