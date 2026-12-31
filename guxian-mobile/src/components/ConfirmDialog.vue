<template>
  <Teleport to="body">
    <transition name="confirm">
      <div v-if="confirmState.open" class="confirm-mask" @click.self="answerConfirm(false)">
        <div class="confirm-box" role="alertdialog" aria-modal="true">
          <div class="confirm-title">{{ confirmState.title }}</div>
          <div class="confirm-content">{{ confirmState.content }}</div>
          <div class="confirm-actions">
            <button class="confirm-btn cancel" type="button" @click="answerConfirm(false)">
              {{ confirmState.cancelText }}
            </button>
            <button class="confirm-btn ok" type="button" @click="answerConfirm(true)">
              {{ confirmState.confirmText }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup lang="ts">
import { confirmState, answerConfirm } from '@/utils/confirm'
</script>

<style scoped>
.confirm-mask {
  position: fixed;
  inset: 0;
  z-index: 2500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: rgba(15, 23, 35, 0.45);
}

.confirm-box {
  width: 100%;
  max-width: 19rem;
  padding: 1.375rem 1.25rem 1.125rem;
  border-radius: var(--radius-lg);
  background: #fff;
  text-align: center;
  box-shadow: 0 1rem 2.5rem rgba(0, 0, 0, 0.18);
}

.confirm-title {
  font-size: 1.0625rem;
  font-weight: 600;
  color: var(--text);
}

.confirm-content {
  margin-top: 0.625rem;
  font-size: 0.9375rem;
  color: var(--text-2);
  line-height: 1.6;
  word-break: break-word;
}

.confirm-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1.25rem;
}

.confirm-btn {
  flex: 1;
  min-height: 2.75rem;
  border-radius: 999px;
  font-size: 0.9375rem;
  font-weight: 600;
  transition: opacity 0.15s ease;
}

.confirm-btn:active {
  opacity: 0.8;
}

.confirm-btn.cancel {
  background: #f2f5f9;
  color: var(--text-2);
}

.confirm-btn.ok {
  background: var(--primary-grad);
  color: #fff;
}

.confirm-enter-active,
.confirm-leave-active {
  transition: opacity 0.18s ease;
}

.confirm-enter-active .confirm-box,
.confirm-leave-active .confirm-box {
  transition: transform 0.18s ease;
}

.confirm-enter-from,
.confirm-leave-to {
  opacity: 0;
}

.confirm-enter-from .confirm-box,
.confirm-leave-to .confirm-box {
  transform: scale(0.94);
}
</style>
