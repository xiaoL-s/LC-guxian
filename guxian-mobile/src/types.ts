/** 工人端手机网页版：接口类型定义 */

export interface MiniUser {
  token: string
  userId: number
  realName: string
  username?: string
  postType?: string
}

export interface ProcessInfo {
  processId: number
  processName: string
  processCode?: string
  unitPrice?: number
}

export interface ScanItem {
  itemId: number
  productName: string
  num: number
  doneProcessIds: number[]
  processReported: Record<string, number>
  availableProcesses: ProcessInfo[]
}

export interface ScanWork {
  workId: number
  workNo: string
  workStatus?: string
  workStatusDesc?: string
  orderNo?: string
  customerName?: string
  items: ScanItem[]
}

export interface IncomeItem {
  label: string
  dateFrom?: string
  dateTo?: string
  qualifiedNum?: number
  badNum?: number
  pieceWage?: number
  count?: number
}

export interface IncomeData {
  realName?: string
  postType?: string
  userId?: number
  items: IncomeItem[]
}

/** 底部选择弹层选项 */
export interface SheetOption {
  label: string
  sub?: string
  disabled?: boolean
}
