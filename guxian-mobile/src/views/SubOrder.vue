<template>
  <div class="gx-page">
    <NavBar title="子单生产" to="/produce" />

    <main class="page-body">
      <!-- 工单信息卡 -->
      <section v-if="work" class="work-card">
        <div class="work-head">
          <div class="work-no">工单号：{{ work.workNo }}</div>
          <div class="work-tag">{{ work.workStatusDesc || '生产中' }}</div>
        </div>
        <div class="work-row">
          <span class="work-label">客户</span>
          <span class="work-value">{{ work.customerName || '—' }}</span>
        </div>
        <div v-if="procStat" class="work-row">
          <span class="work-label">当前产品当前工序已报</span>
          <span class="work-value">{{ procStat.reported }} 件</span>
        </div>
        <div v-if="procStat" class="work-row">
          <span class="work-label">剩余可报</span>
          <span class="work-value highlight">{{ procStat.remain }} 件</span>
        </div>
        <button class="clear-btn" type="button" @click="clearWork">× 清除</button>
      </section>

      <!-- 扫码入口 -->
      <button class="scan-box" type="button" :disabled="parsing" @click="scannerOpen = true">
        <span class="scan-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="34" height="34">
            <path
              d="M4 9V5.8A1.8 1.8 0 015.8 4H9M15 4h3.2A1.8 1.8 0 0120 5.8V9M20 15v3.2a1.8 1.8 0 01-1.8 1.8H15M9 20H5.8A1.8 1.8 0 014 18.2V15"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
            <path d="M4 12h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </span>
        <span class="scan-text">{{ parsing ? '识别中...' : work ? '重新扫描工序' : '扫描工序' }}</span>
        <span class="scan-desc">点击扫描订单上的二维码</span>
      </button>

      <!-- 选择与报工 -->
      <section class="form-card card">
        <div class="form-head">
          <span class="form-title">报工产品</span>
          <span class="form-tip">（一个订单多个产品，分别报工分别计价）</span>
        </div>
        <button class="picker-box" type="button" :disabled="!items.length" @click="itemSheetOpen = true">
          <span v-if="curItem" class="picker-val">{{ itemNames[itemIndex] }}</span>
          <span v-else class="ph-text">请先扫码选择工单</span>
          <span class="arrow" aria-hidden="true">▾</span>
        </button>

        <div class="form-head">
          <span class="form-title">工序</span>
          <span class="form-tip">（已完成工序会自动标记）</span>
        </div>
        <button class="picker-box" type="button" :disabled="!curProcesses.length" @click="procSheetOpen = true">
          <span v-if="curProcesses[procIndex]" class="picker-val">{{ processNames[procIndex] }}</span>
          <span v-else class="ph-text">请选择工序</span>
          <span class="arrow" aria-hidden="true">▾</span>
        </button>

        <div class="form-head">
          <span class="form-title">完成数量</span>
        </div>
        <div class="num-box">
          <button
            class="num-btn"
            type="button"
            aria-label="减少"
            :disabled="qualifiedNum <= 1"
            @click="stepNum(-1)"
          >
            −
          </button>
          <input
            class="num-input"
            type="text"
            inputmode="numeric"
            pattern="[0-9]*"
            maxlength="4"
            aria-label="完成数量"
            :value="numText"
            @input="onNumInput"
            @blur="normalizeNum"
          />
          <button class="num-btn" type="button" aria-label="增加" :disabled="plusDisabled" @click="stepNum(1)">
            ＋
          </button>
        </div>
        <div class="num-tip">
          该产品该工序最多报该产品数量（当前剩余 {{ procStat ? procStat.remain : '扫码后显示' }} 件）
        </div>

        <button
          class="btn-primary submit-btn"
          type="button"
          :disabled="submitting || !work"
          @click="submit"
        >
          <span v-if="submitting" class="btn-spinner" aria-hidden="true"></span>
          {{ submitting ? '提交中...' : '确认报工' }}
        </button>
      </section>
    </main>

    <QrScanner :open="scannerOpen" @close="scannerOpen = false" @decoded="onDecoded" />

    <BottomSheet
      :open="itemSheetOpen"
      title="选择报工产品"
      :options="itemOptions"
      :active-index="itemIndex"
      @close="itemSheetOpen = false"
      @select="onSelectItem"
    />

    <BottomSheet
      :open="procSheetOpen"
      title="选择工序"
      :options="procOptions"
      :active-index="procIndex"
      @close="procSheetOpen = false"
      @select="onSelectProc"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import NavBar from '@/components/NavBar.vue'
import QrScanner from '@/components/QrScanner.vue'
import BottomSheet from '@/components/BottomSheet.vue'
import { errMsg, request } from '@/utils/request'
import { toastError, toastInfo, toastSuccess } from '@/utils/toast'
import type { ProcessInfo, ScanItem, ScanWork, SheetOption } from '@/types'

interface ProcStat {
  reported: number
  remain: number
}

const work = ref<ScanWork | null>(null)
const items = ref<ScanItem[]>([])
const itemIndex = ref(0)
const processes = ref<ProcessInfo[]>([])
const curProcesses = ref<ProcessInfo[]>([])
const procIndex = ref(0)
const qualifiedNum = ref(1)
const numText = ref('1')
const submitting = ref(false)
const parsing = ref(false)
const scannerOpen = ref(false)
const itemSheetOpen = ref(false)
const procSheetOpen = ref(false)

const qrRaw = ref('')

const curItem = computed<ScanItem | null>(() => items.value[itemIndex.value] || null)
const curProcess = computed<ProcessInfo | null>(() => curProcesses.value[procIndex.value] || null)

const itemNames = computed(() => items.value.map((it) => `${it.productName}（${it.num}件）`))
const processNames = computed(() =>
  curProcesses.value.map((p) => (isDone(p.processId) ? `${p.processName} ✓已完成` : p.processName))
)

const procStat = computed<ProcStat | null>(() => {
  const item = curItem.value
  const p = curProcess.value
  if (!item || !p) return null
  const reported = Number((item.processReported || {})[String(p.processId)] || 0)
  return { reported, remain: Math.max(0, (item.num || 0) - reported) }
})

const plusDisabled = computed(() => {
  if (!procStat.value) return false
  return procStat.value.remain <= 0 || qualifiedNum.value >= procStat.value.remain
})

const itemOptions = computed<SheetOption[]>(() =>
  items.value.map((it) => ({
    label: it.productName || '未命名产品',
    sub: `数量 ${it.num} 件 · 可报工序 ${(it.availableProcesses || []).length} 道`
  }))
)

const procOptions = computed<SheetOption[]>(() =>
  curProcesses.value.map((p) => {
    const done = isDone(p.processId)
    const reported = Number((curItem.value?.processReported || {})[String(p.processId)] || 0)
    const total = curItem.value?.num ?? 0
    const price = Number(p.unitPrice ?? 0).toFixed(2)
    return {
      label: done ? `${p.processName} ✓已完成` : p.processName,
      sub: done ? '该产品该工序已完成' : `单价 ¥${price} · 已报 ${reported} / ${total} 件`,
      disabled: done
    }
  })
)

function isDone(processId: number): boolean {
  const done = curItem.value?.doneProcessIds || []
  return done.map(String).includes(String(processId))
}

/* ------------------------------ 工单/工序状态 ------------------------------ */

function maxNum(): number {
  const r = procStat.value?.remain ?? 0
  return r > 0 ? r : 0
}

function applyNum(v: number): void {
  let n = Math.floor(Number(v))
  if (!Number.isFinite(n) || n < 1) n = 1
  const max = maxNum()
  if (max > 0 && n > max) n = max
  qualifiedNum.value = n
  numText.value = String(n)
}

function stepNum(delta: number): void {
  const cur = Number.isFinite(Number(numText.value)) && Number(numText.value) >= 1 ? Math.floor(Number(numText.value)) : 1
  const max = maxNum()
  let next = cur + delta
  if (next < 1) next = 1
  if (max > 0 && next > max) next = max
  qualifiedNum.value = next
  numText.value = String(next)
}

function onNumInput(e: Event): void {
  const raw = (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 4)
  if (raw === '') {
    numText.value = ''
    qualifiedNum.value = 1
    return
  }
  let n = Number(raw)
  if (!Number.isFinite(n) || n < 1) n = 1
  const max = maxNum()
  if (max > 0 && n > max) {
    n = max
    numText.value = String(n)
    qualifiedNum.value = n
    return
  }
  numText.value = raw
  qualifiedNum.value = n
}

function normalizeNum(): void {
  applyNum(Number(numText.value) || 1)
}

/**
 * 按当前产品刷新工序下拉与选中项：只显示该产品可报工序（单价>0），已完成标记
 * keepProcessId：刷新时停在原工序，不自动跳到下一道；首次扫码（不传）默认选第一个未完成工序
 */
function applyItemState(
  opts: { keepProcessId?: number | string } = {}
): void {
  const item = curItem.value
  const all = processes.value || []
  let avail: ProcessInfo[]
  if (item && item.availableProcesses && item.availableProcesses.length) {
    avail = item.availableProcesses
  } else if (!item) {
    avail = all
  } else {
    // 该产品无可报工序（全部 0 元 / 未配置）
    avail = []
  }
  if (!avail.length) {
    curProcesses.value = []
    procIndex.value = 0
    return
  }
  const doneSet = new Set((item?.doneProcessIds || []).map(String))
  let idx = 0
  if (opts.keepProcessId !== undefined && opts.keepProcessId !== '') {
    const at = avail.findIndex((p) => String(p.processId) === String(opts.keepProcessId))
    idx = at >= 0 ? at : 0
  } else {
    for (let i = 0; i < avail.length; i++) {
      if (!doneSet.has(String(avail[i].processId))) {
        idx = i
        break
      }
    }
  }
  curProcesses.value = avail
  procIndex.value = idx
}

async function loadProcesses(): Promise<void> {
  try {
    const list = await request<ProcessInfo[]>('/mini/work/processes')
    processes.value = Array.isArray(list) ? list : []
    if (work.value) applyItemState({ keepProcessId: curProcess.value?.processId })
  } catch {
    /* 兜底：扫码后 scanInfo 会自带各产品可报工序，这里失败不影响报工 */
  }
}

/* ------------------------------ 扫码识别 ------------------------------ */

function onDecoded(content: string): void {
  scannerOpen.value = false
  qrRaw.value = content
  void parseQr()
}

async function parseQr(
  opts: { keepProcessId?: number | string; keepItem?: boolean; silent?: boolean } = {}
): Promise<boolean> {
  const raw = qrRaw.value
  if (!raw || parsing.value) return false
  parsing.value = true
  try {
    const w = await request<ScanWork>('/mini/work/qrParse', {
      method: 'POST',
      data: { content: raw }
    })
    if (!w) throw new Error('未找到该工单')
    const nextItems: ScanItem[] = (w.items || []).map((it) => ({
      itemId: it.itemId,
      productName: it.productName || '',
      num: Number(it.num) || 0,
      doneProcessIds: Array.isArray(it.doneProcessIds) ? it.doneProcessIds.map(Number) : [],
      processReported: it.processReported || {},
      availableProcesses: Array.isArray(it.availableProcesses) ? it.availableProcesses : []
    }))
    const oldIndex = itemIndex.value
    work.value = { ...w, items: nextItems }
    items.value = nextItems
    itemIndex.value = opts.keepItem && oldIndex < nextItems.length ? oldIndex : 0
    applyNum(1)
    applyItemState({ keepProcessId: opts.keepProcessId })
    if (!opts.silent) toastSuccess('识别成功：' + w.workNo)
    return true
  } catch (e) {
    toastError(errMsg(e, '识别失败'))
    return false
  } finally {
    parsing.value = false
  }
}

/* ------------------------------ 交互 ------------------------------ */

function onSelectItem(idx: number): void {
  itemSheetOpen.value = false
  itemIndex.value = idx
  applyNum(1)
  applyItemState()
}

function onSelectProc(idx: number): void {
  procSheetOpen.value = false
  const p = curProcesses.value[idx]
  if (p && isDone(p.processId)) {
    toastInfo('该工序已完成，请选择其他工序')
    return
  }
  procIndex.value = idx
}

async function submit(): Promise<void> {
  if (submitting.value) return
  if (!work.value) {
    toastInfo('请先扫码识别工单')
    return
  }
  const item = curItem.value
  if (!item) {
    toastInfo('请选择报工产品')
    return
  }
  const p = curProcess.value
  if (!p) {
    toastInfo('该产品无可报工序')
    return
  }
  if (isDone(p.processId)) {
    toastInfo('该产品该工序已完成，请选择其他工序')
    applyItemState({ keepProcessId: p.processId })
    return
  }
  const q = Math.max(1, Math.floor(Number(numText.value) || 1))
  const remain = procStat.value?.remain || 0
  if (remain <= 0) {
    toastInfo('该工序已全部报完')
    return
  }
  if (q > remain) {
    toastInfo('最多还可报 ' + remain + ' 件')
    applyNum(remain)
    return
  }
  submitting.value = true
  try {
    await request('/mini/work/report', {
      method: 'POST',
      data: {
        workId: work.value.workId,
        itemId: item.itemId,
        processId: p.processId,
        qualifiedNum: q,
        badNum: 0
      }
    })
    toastSuccess('报工成功')
    // 刷新剩余数量与工序状态：停在刚才报的这道工序，由工人自己选下一道
    await parseQr({ keepProcessId: p.processId, keepItem: true, silent: true })
  } catch (e) {
    toastError(errMsg(e, '报工失败'))
  } finally {
    submitting.value = false
  }
}

function clearWork(): void {
  work.value = null
  qrRaw.value = ''
  items.value = []
  itemIndex.value = 0
  curProcesses.value = []
  procIndex.value = 0
  applyNum(1)
}

/* ------------------------------ 切回前台自动刷新 ------------------------------ */

function onVisible(): void {
  if (document.visibilityState === 'visible' && qrRaw.value && work.value && !submitting.value) {
    void parseQr({ keepProcessId: curProcess.value?.processId, keepItem: true, silent: true })
  }
}

onMounted(() => {
  void loadProcesses()
  document.addEventListener('visibilitychange', onVisible)
})

onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', onVisible)
})
</script>

<style scoped>
/* ---------- 工单卡片 ---------- */
.work-card {
  position: relative;
  padding: 1.065rem 1.125rem;
  margin-bottom: 0.875rem;
  border-radius: var(--radius-lg);
  background: var(--primary-grad);
  color: #fff;
  box-shadow: var(--shadow-blue);
}

.work-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding-right: 3.25rem;
  margin-bottom: 0.55rem;
}

.work-no {
  font-size: 1rem;
  font-weight: 700;
  word-break: break-all;
}

.work-tag {
  flex: 0 0 auto;
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.25);
  font-size: 0.6875rem;
}

.work-row {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 0.3rem;
  font-size: 0.8125rem;
}

.work-label {
  flex: 0 0 auto;
  color: rgba(255, 255, 255, 0.82);
}

.work-value {
  min-width: 0;
  text-align: right;
  font-weight: 600;
  word-break: break-word;
}

.work-value.highlight {
  color: #ffe27a;
  font-size: 0.9375rem;
}

.clear-btn {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.14);
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.6875rem;
}

/* ---------- 扫码卡片 ---------- */
.scan-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  padding: 1.375rem 1rem;
  margin-bottom: 0.875rem;
  border: 2px dashed #cfe4fb;
  border-radius: var(--radius-lg);
  background: #fff;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.scan-box:active:not(:disabled) {
  background: #f6fbff;
  border-color: var(--primary);
}

.scan-box:disabled {
  opacity: 0.7;
}

.scan-icon {
  display: flex;
  color: var(--primary);
  line-height: 1;
}

.scan-text {
  margin-top: 0.45rem;
  font-size: 1rem;
  font-weight: 700;
  color: var(--primary);
}

.scan-desc {
  margin-top: 0.2rem;
  font-size: 0.75rem;
  color: var(--muted);
}

/* ---------- 表单 ---------- */
.form-card {
  padding: 1.125rem 1rem 1.375rem;
}

.form-head {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  margin-bottom: 0.45rem;
}

.form-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text);
}

.form-tip {
  font-size: 0.6875rem;
  color: var(--muted);
  line-height: 1.5;
}

.picker-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  width: 100%;
  min-height: max(3.125rem, 44px);
  margin-bottom: 0.875rem;
  padding: 0.75rem 0.9rem;
  border-radius: 0.875rem;
  background: #f5f7fa;
  text-align: left;
  font-size: 0.9375rem;
  transition: background 0.15s ease;
}

.picker-box:active:not(:disabled) {
  background: #edf4fc;
}

.picker-box:disabled {
  cursor: not-allowed;
}

.picker-val {
  flex: 1;
  min-width: 0;
  color: var(--text);
  word-break: break-word;
}

.ph-text {
  flex: 1;
  color: #b6bec8;
}

.arrow {
  flex: 0 0 auto;
  color: var(--muted);
  font-size: 0.875rem;
}

.num-box {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border-radius: 0.875rem;
  background: #f5f7fa;
}

.num-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: max(2.75rem, 44px);
  height: max(2.75rem, 44px);
  border-radius: 0.75rem;
  background: #fff;
  color: var(--primary);
  font-size: 1.5rem;
  line-height: 1;
  box-shadow: 0 0.125rem 0.5rem rgba(0, 0, 0, 0.06);
}

.num-btn:active:not(:disabled) {
  background: var(--primary-soft);
}

.num-btn:disabled {
  color: #c6ccd4;
  cursor: not-allowed;
}

.num-input {
  flex: 1;
  min-width: 0;
  height: 2.75rem;
  text-align: center;
  font-size: 1.375rem;
  font-weight: 700;
  color: var(--text);
}

.num-tip {
  margin-top: 0.5rem;
  font-size: 0.6875rem;
  line-height: 1.6;
  color: var(--muted);
}

.submit-btn {
  margin-top: 1.25rem;
}
</style>
