import { reactive } from 'vue'

export type ToastType = 'success' | 'error' | 'info'

export interface ToastItem {
  id: number
  text: string
  type: ToastType
}

export const toastState = reactive<{ list: ToastItem[] }>({ list: [] })

let seq = 0

export function showToast(text: string, type: ToastType = 'info', duration = 2200): void {
  const item: ToastItem = { id: ++seq, text, type }
  toastState.list.push(item)
  if (toastState.list.length > 3) toastState.list.shift()
  window.setTimeout(() => {
    const i = toastState.list.findIndex((t) => t.id === item.id)
    if (i > -1) toastState.list.splice(i, 1)
  }, duration)
}

export const toastSuccess = (t: string) => showToast(t, 'success')
export const toastError = (t: string) => showToast(t, 'error', 2600)
export const toastInfo = (t: string) => showToast(t, 'info')
