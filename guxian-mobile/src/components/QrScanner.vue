<template>
  <Teleport to="body">
    <transition name="sheet">
      <div v-if="open" class="qs-mask" @click.self="onMaskClick">
        <!-- 摄像头实时扫码 -->
        <div v-if="mode === 'camera'" class="qs-camera">
          <video ref="videoRef" class="qs-video" playsinline muted autoplay></video>
          <div class="qs-frame" aria-hidden="true">
            <span class="qs-corner tl"></span>
            <span class="qs-corner tr"></span>
            <span class="qs-corner bl"></span>
            <span class="qs-corner br"></span>
            <span class="qs-laser"></span>
          </div>
          <div class="qs-cam-top">
            <button class="qs-cam-back" type="button" @click="backToMenu">‹ 返回</button>
            <span class="qs-cam-title">将二维码放入框内</span>
            <span class="qs-cam-place"></span>
          </div>
          <div class="qs-cam-tip">自动识别生产单右侧的工人计件码</div>
        </div>

        <!-- 扫码方式选择面板 -->
        <div v-else class="qs-panel sheet-panel" role="dialog" aria-modal="true" aria-label="扫描工序">
          <div class="qs-handle" aria-hidden="true"></div>
          <div class="qs-title">扫描工序</div>
          <div class="qs-sub">扫描生产单右侧的工人计件二维码</div>

          <button class="qs-option" type="button" @click="startCamera">
            <span class="qs-opt-icon blue">扫</span>
            <span class="qs-opt-text">
              <span class="qs-opt-name">打开摄像头扫码</span>
              <span class="qs-opt-desc">{{ cameraHint }}</span>
            </span>
            <span class="qs-arrow" aria-hidden="true">›</span>
          </button>

          <button class="qs-option" type="button" @click="pickPhoto">
            <span class="qs-opt-icon green">拍</span>
            <span class="qs-opt-text">
              <span class="qs-opt-name">拍照识别</span>
              <span class="qs-opt-desc">对准二维码拍一张，自动识别</span>
            </span>
            <span class="qs-arrow" aria-hidden="true">›</span>
          </button>
          <input
            ref="fileRef"
            class="qs-file"
            type="file"
            accept="image/*"
            capture="environment"
            tabindex="-1"
            aria-hidden="true"
            @change="onFileChange"
          />

          <div class="qs-manual">
            <div class="qs-manual-title">手动输入二维码内容 / 工单ID</div>
            <textarea
              v-model="manualText"
              class="qs-textarea"
              rows="2"
              autocapitalize="off"
              autocomplete="off"
              spellcheck="false"
              placeholder="例如 GX1|WO|22|20261109X0001 或直接输入 22"
            ></textarea>
            <button class="qs-manual-btn" type="button" :disabled="!manualText.trim()" @click="submitManual">
              确认识别
            </button>
          </div>

          <button class="qs-close" type="button" @click="handleClose">取消</button>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import jsQR from 'jsqr'
import { toastError, toastInfo } from '@/utils/toast'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'decoded', content: string): void
}>()

const mode = ref<'menu' | 'camera'>('menu')
const manualText = ref('')
const fileRef = ref<HTMLInputElement | null>(null)
const videoRef = ref<HTMLVideoElement | null>(null)

/** 摄像头实时扫码需要安全上下文（HTTPS 或 localhost） */
const cameraSupported = computed(() => {
  return (
    typeof navigator !== 'undefined' &&
    typeof window !== 'undefined' &&
    window.isSecureContext &&
    !!navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === 'function'
  )
})

const cameraHint = computed(() =>
  cameraSupported.value ? '实时对准二维码，自动识别' : '当前非 HTTPS 访问，请用拍照识别或手动输入'
)

let stream: MediaStream | null = null
let scanTimer = 0
let scanToken = 0
let scanCanvas: HTMLCanvasElement | null = null

watch(
  () => props.open,
  (v) => {
    if (v) {
      mode.value = 'menu'
      manualText.value = ''
    } else {
      stopCamera()
      mode.value = 'menu'
    }
  }
)

onBeforeUnmount(stopCamera)

function onMaskClick(): void {
  if (mode.value === 'menu') handleClose()
}

function handleClose(): void {
  stopCamera()
  mode.value = 'menu'
  emit('close')
}

function backToMenu(): void {
  stopCamera()
  mode.value = 'menu'
}

/* ------------------------------ 摄像头实时扫码 ------------------------------ */

async function startCamera(): Promise<void> {
  if (!cameraSupported.value) {
    toastInfo('当前网页无法调用摄像头，请用「拍照识别」或「手动输入」')
    return
  }
  mode.value = 'camera'
  await nextTick()
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false
    })
    const video = videoRef.value
    if (!video || mode.value !== 'camera') {
      stopCamera()
      return
    }
    video.srcObject = stream
    try {
      await video.play()
    } catch {
      /* 部分浏览器 autoplay 已开始播放，忽略 */
    }
    const token = ++scanToken
    scheduleScan(token)
  } catch (err: unknown) {
    const name = (err as { name?: string })?.name || ''
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      toastError('摄像头权限被拒绝，请在浏览器设置里允许，或改用拍照识别 / 手动输入')
    } else if (name === 'NotFoundError' || name === 'OverconstrainedError') {
      toastError('未检测到摄像头，请改用拍照识别或手动输入')
    } else if (name === 'NotReadableError') {
      toastError('摄像头被其他应用占用，请改用拍照识别或手动输入')
    } else {
      toastError('无法打开摄像头，请改用拍照识别或手动输入')
    }
    stopCamera()
    mode.value = 'menu'
  }
}

function scheduleScan(token: number): void {
  if (token !== scanToken || mode.value !== 'camera') return
  const video = videoRef.value
  if (!video) return
  if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
    try {
      if (!scanCanvas) scanCanvas = document.createElement('canvas')
      const vw = video.videoWidth
      const vh = video.videoHeight
      const scale = Math.min(1, 640 / Math.max(vw, vh))
      const cw = Math.max(1, Math.round(vw * scale))
      const ch = Math.max(1, Math.round(vh * scale))
      if (scanCanvas.width !== cw) scanCanvas.width = cw
      if (scanCanvas.height !== ch) scanCanvas.height = ch
      const ctx = scanCanvas.getContext('2d', { willReadFrequently: true })
      if (ctx) {
        ctx.drawImage(video, 0, 0, cw, ch)
        const img = ctx.getImageData(0, 0, cw, ch)
        const code = jsQR(img.data, cw, ch, { inversionAttempts: 'dontInvert' })
        const content = code && code.data ? code.data.trim() : ''
        if (content) {
          stopCamera()
          emit('decoded', content)
          emit('close')
          return
        }
      }
    } catch {
      /* 单帧解析异常不打断循环 */
    }
  }
  scanTimer = window.setTimeout(() => scheduleScan(token), 200)
}

function stopCamera(): void {
  scanToken++
  if (scanTimer) {
    window.clearTimeout(scanTimer)
    scanTimer = 0
  }
  if (stream) {
    stream.getTracks().forEach((t) => t.stop())
    stream = null
  }
  const v = videoRef.value
  if (v) {
    try {
      v.pause()
    } catch {
      /* ignore */
    }
    v.srcObject = null
  }
  scanCanvas = null
}

/* ------------------------------ 拍照识别 ------------------------------ */

function pickPhoto(): void {
  fileRef.value?.click()
}

async function onFileChange(e: Event): Promise<void> {
  const input = e.target as HTMLInputElement
  const file = input.files && input.files[0]
  input.value = ''
  if (!file) return
  try {
    const content = await decodeImageFile(file)
    if (content) {
      emit('decoded', content)
      emit('close')
    } else {
      toastError('没有识别到二维码，请对准再拍一次或手动输入')
    }
  } catch {
    toastError('图片读取失败，请重试或手动输入')
  }
}

function decodeImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        const iw = img.naturalWidth || img.width
        const ih = img.naturalHeight || img.height
        const max = 1200
        const scale = Math.min(1, max / Math.max(iw, ih))
        const w = Math.max(1, Math.round(iw * scale))
        const h = Math.max(1, Math.round(ih * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        if (!ctx) {
          URL.revokeObjectURL(url)
          reject(new Error('canvas unavailable'))
          return
        }
        ctx.drawImage(img, 0, 0, w, h)
        const data = ctx.getImageData(0, 0, w, h)
        const code = jsQR(data.data, w, h, { inversionAttempts: 'attemptBoth' })
        const content = code && code.data ? code.data.trim() : ''
        URL.revokeObjectURL(url)
        resolve(content)
      } catch (err) {
        URL.revokeObjectURL(url)
        reject(err)
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('image load failed'))
    }
    img.src = url
  })
}

/* ------------------------------ 手动输入 ------------------------------ */

function submitManual(): void {
  const content = manualText.value.trim()
  if (!content) {
    toastInfo('请输入二维码内容或工单ID')
    return
  }
  emit('decoded', content)
  emit('close')
}
</script>

<style scoped>
.qs-mask {
  position: fixed;
  inset: 0;
  z-index: 2200;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(10, 16, 26, 0.62);
}

/* ---------- 选项面板 ---------- */
.qs-panel {
  width: 100%;
  max-width: 34rem;
  max-height: 92dvh;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 0.5rem 1rem calc(var(--safe-bottom) + 0.75rem);
  border-radius: 1.25rem 1.25rem 0 0;
  background: #fff;
  box-shadow: 0 -0.5rem 1.5rem rgba(0, 0, 0, 0.14);
}

.qs-handle {
  width: 2.25rem;
  height: 0.25rem;
  margin: 0.125rem auto 0.75rem;
  border-radius: 999px;
  background: #dfe4ea;
}

.qs-title {
  font-size: 1.0625rem;
  font-weight: 600;
  color: var(--text);
}

.qs-sub {
  margin-top: 0.125rem;
  font-size: 0.8125rem;
  color: var(--muted);
}

.qs-option {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 4rem;
  margin-top: 0.75rem;
  padding: 0.75rem;
  text-align: left;
  border-radius: 1rem;
  background: #f7f9fc;
  transition: background 0.15s ease, transform 0.15s ease;
}

.qs-option:active {
  background: #eef4fb;
  transform: scale(0.99);
}

.qs-opt-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.75rem;
  font-size: 1rem;
  font-weight: 700;
}

.qs-opt-icon.blue {
  background: var(--primary-soft);
  color: var(--primary);
}

.qs-opt-icon.green {
  background: var(--success-soft);
  color: var(--success);
}

.qs-opt-text {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  margin-left: 0.75rem;
}

.qs-opt-name {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text);
}

.qs-opt-desc {
  margin-top: 0.125rem;
  font-size: 0.75rem;
  color: var(--muted);
  line-height: 1.45;
}

.qs-arrow {
  margin-left: 0.5rem;
  font-size: 1.25rem;
  color: #c6ccd4;
}

.qs-file {
  display: none;
}

.qs-manual {
  margin-top: 0.875rem;
  padding: 0.875rem;
  border-radius: 1rem;
  background: #f7f9fc;
}

.qs-manual-title {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-2);
}

.qs-textarea {
  display: block;
  width: 100%;
  min-height: 3rem;
  margin-top: 0.5rem;
  padding: 0.625rem 0.75rem;
  border-radius: 0.75rem;
  background: #fff;
  border: 1px solid var(--line);
  font-size: 16px;
  line-height: 1.5;
  color: var(--text);
  resize: none;
}

.qs-textarea:focus {
  border-color: var(--primary);
}

.qs-manual-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: max(2.75rem, 44px);
  margin-top: 0.625rem;
  border-radius: 999px;
  background: var(--primary-grad);
  color: #fff;
  font-size: 0.9375rem;
  font-weight: 600;
}

.qs-manual-btn:disabled {
  background: #b9dcfa;
}

.qs-close {
  display: block;
  width: 100%;
  min-height: 2.75rem;
  margin-top: 0.5rem;
  font-size: 0.9375rem;
  color: var(--muted);
}

/* ---------- 摄像头 ---------- */
.qs-camera {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #000;
  overflow: hidden;
}

.qs-video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.qs-frame {
  position: relative;
  z-index: 2;
  width: min(64vw, 16rem);
  aspect-ratio: 1 / 1;
  border-radius: 1rem;
  box-shadow: 0 0 0 100vmax rgba(0, 0, 0, 0.45);
  overflow: hidden;
}

.qs-corner {
  position: absolute;
  width: 1.5rem;
  height: 1.5rem;
  border: 3px solid #5ac8fa;
}

.qs-corner.tl {
  top: 0;
  left: 0;
  border-right: none;
  border-bottom: none;
  border-top-left-radius: 0.75rem;
}

.qs-corner.tr {
  top: 0;
  right: 0;
  border-left: none;
  border-bottom: none;
  border-top-right-radius: 0.75rem;
}

.qs-corner.bl {
  bottom: 0;
  left: 0;
  border-right: none;
  border-top: none;
  border-bottom-left-radius: 0.75rem;
}

.qs-corner.br {
  right: 0;
  bottom: 0;
  border-left: none;
  border-top: none;
  border-bottom-right-radius: 0.75rem;
}

.qs-laser {
  position: absolute;
  left: 8%;
  right: 8%;
  height: 2px;
  background: linear-gradient(90deg, transparent, #5ac8fa, transparent);
  animation: qs-scan 1.8s ease-in-out infinite;
}

@keyframes qs-scan {
  0% {
    top: 10%;
  }
  50% {
    top: 88%;
  }
  100% {
    top: 10%;
  }
}

.qs-cam-top {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 3;
  display: grid;
  grid-template-columns: 4.5rem 1fr 4.5rem;
  align-items: center;
  padding: calc(var(--safe-top) + 0.75rem) 0.75rem 0.75rem;
}

.qs-cam-back {
  min-height: 2.5rem;
  text-align: left;
  color: #fff;
  font-size: 0.9375rem;
}

.qs-cam-title {
  text-align: center;
  color: #fff;
  font-size: 1rem;
  font-weight: 600;
}

.qs-cam-tip {
  position: absolute;
  bottom: calc(var(--safe-bottom) + 2.25rem);
  left: 0;
  right: 0;
  z-index: 3;
  text-align: center;
  color: rgba(255, 255, 255, 0.88);
  font-size: 0.875rem;
}
</style>
