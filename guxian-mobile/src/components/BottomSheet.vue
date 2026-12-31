<template>
  <Teleport to="body">
    <transition name="sheet">
      <div v-if="open" class="bs-mask" @click.self="emit('close')">
        <div class="bs-panel sheet-panel" role="dialog" aria-modal="true" :aria-label="title">
          <div class="bs-handle" aria-hidden="true"></div>
          <div class="bs-head">
            <span class="bs-title">{{ title }}</span>
            <button class="bs-close" type="button" aria-label="关闭" @click="emit('close')">×</button>
          </div>
          <div class="bs-list">
            <button
              v-for="(opt, i) in options"
              :key="i"
              class="bs-item"
              :class="{ active: i === activeIndex, disabled: opt.disabled }"
              type="button"
              :disabled="opt.disabled"
              @click="choose(i)"
            >
              <span class="bs-item-main">
                <span class="bs-item-label">{{ opt.label }}</span>
                <span v-if="opt.sub" class="bs-item-sub">{{ opt.sub }}</span>
              </span>
              <span v-if="i === activeIndex" class="bs-check" aria-hidden="true">✓</span>
            </button>
            <div v-if="!options.length" class="bs-empty">暂无可选项</div>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup lang="ts">
import type { SheetOption } from '@/types'

defineProps<{
  open: boolean
  title: string
  options: SheetOption[]
  activeIndex: number
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'select', index: number): void
}>()

function choose(i: number): void {
  emit('select', i)
}
</script>

<style scoped>
.bs-mask {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(15, 23, 35, 0.45);
}

.bs-panel {
  width: 100%;
  max-width: 34rem;
  max-height: 72vh;
  max-height: 72dvh;
  display: flex;
  flex-direction: column;
  padding: 0.5rem 1rem calc(var(--safe-bottom) + 0.75rem);
  border-radius: 1.25rem 1.25rem 0 0;
  background: #fff;
  box-shadow: 0 -0.5rem 1.5rem rgba(0, 0, 0, 0.12);
}

.bs-handle {
  width: 2.25rem;
  height: 0.25rem;
  margin: 0.125rem auto 0.5rem;
  border-radius: 999px;
  background: #dfe4ea;
}

.bs-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.25rem 0 0.5rem;
}

.bs-title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text);
}

.bs-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  font-size: 1.375rem;
  line-height: 1;
  color: var(--muted);
  background: #f2f5f9;
}

.bs-list {
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.bs-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  width: 100%;
  padding: 0.875rem 0.75rem;
  text-align: left;
  border-bottom: 1px solid var(--line);
  border-radius: 0.75rem;
}

.bs-item:last-child {
  border-bottom: none;
}

.bs-item:active:not(:disabled) {
  background: #f4f8fd;
}

.bs-item.active {
  background: var(--primary-soft);
}

.bs-item.disabled {
  opacity: 0.55;
}

.bs-item-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.bs-item-label {
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--text);
  word-break: break-word;
}

.bs-item-sub {
  margin-top: 0.125rem;
  font-size: 0.8125rem;
  color: var(--muted);
}

.bs-check {
  flex: 0 0 auto;
  font-size: 1.0625rem;
  font-weight: 700;
  color: var(--primary);
}

.bs-empty {
  padding: 2rem 0;
  text-align: center;
  color: var(--muted);
  font-size: 0.875rem;
}
</style>
