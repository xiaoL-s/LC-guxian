<template>
  <header class="nav-bar">
    <button v-if="to" class="nav-btn" type="button" aria-label="返回" @click="goBack">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path
          d="M15 5l-7 7 7 7"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>
    <span v-else class="nav-btn" aria-hidden="true"></span>
    <div class="nav-title">{{ title }}</div>
    <div class="nav-right"><slot name="right" /></div>
  </header>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const props = defineProps<{
  title: string
  /** 返回目标页；不传则用浏览器后退 */
  to?: string
}>()
const router = useRouter()

function goBack(): void {
  if (props.to) router.replace(props.to)
  else router.back()
}
</script>
