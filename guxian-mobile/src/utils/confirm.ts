import { reactive } from 'vue'

export const confirmState = reactive({
  open: false,
  title: '提示',
  content: '',
  confirmText: '确定',
  cancelText: '取消'
})

let resolver: ((ok: boolean) => void) | null = null

export function confirmBox(
  content: string,
  options: { title?: string; confirmText?: string; cancelText?: string } = {}
): Promise<boolean> {
  confirmState.title = options.title || '提示'
  confirmState.content = content
  confirmState.confirmText = options.confirmText || '确定'
  confirmState.cancelText = options.cancelText || '取消'
  confirmState.open = true
  return new Promise((resolve) => {
    resolver = resolve
  })
}

export function answerConfirm(ok: boolean): void {
  confirmState.open = false
  if (resolver) {
    resolver(ok)
    resolver = null
  }
}
