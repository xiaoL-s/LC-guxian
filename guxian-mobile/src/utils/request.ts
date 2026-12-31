import type { MiniUser } from '@/types'

const TOKEN_KEY = 'gx_mobile_token'
const USER_KEY = 'gx_mobile_user'
const BASE_KEY = 'gx_mobile_base_url'

const DEFAULT_BASE = (__APP_DEFAULT_API__ || '/mini-api').replace(/\/+$/, '')

export class ApiError extends Error {
  code: number
  constructor(message: string, code = 0) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

/* ------------------------------ 网络设置（服务器地址） ------------------------------ */

export function getCustomBase(): string {
  try {
    return localStorage.getItem(BASE_KEY) || ''
  } catch {
    return ''
  }
}

/** 实际请求使用的 API 根地址：优先用户自定义，否则使用默认同源 /mini-api */
export function getApiBase(): string {
  const custom = getCustomBase()
  return (custom || DEFAULT_BASE).replace(/\/+$/, '')
}

/**
 * 保存自定义服务器地址。
 * - 空字符串 = 恢复默认（同源 /mini-api）
 * - 支持 192.168.11.112:8086、http://192.168.11.112:8086、https://erp.xxx.com
 */
export function saveCustomBase(input: string): { ok: boolean; base: string; message?: string } {
  const raw = (input || '').trim()
  if (!raw) {
    try {
      localStorage.removeItem(BASE_KEY)
    } catch {
      /* ignore */
    }
    return { ok: true, base: getApiBase() }
  }
  let v = raw
  if (!/^https?:\/\//i.test(v)) v = 'http://' + v
  v = v.replace(/\/+$/, '')
  try {
    const u = new URL(v)
    const hostOk = /^[\w.-]+(:\d+)?$/i.test(u.host)
    if (!u.hostname || !hostOk) {
      return { ok: false, base: getApiBase(), message: '格式不正确，示例：192.168.11.112:8086' }
    }
    const base = u.origin
    localStorage.setItem(BASE_KEY, base)
    return { ok: true, base }
  } catch {
    return { ok: false, base: getApiBase(), message: '格式不正确，示例：192.168.11.112:8086' }
  }
}

/* ------------------------------ 登录态 ------------------------------ */

export function getToken(): string {
  try {
    return localStorage.getItem(TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export function getUser(): MiniUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as MiniUser) : null
  } catch {
    return null
  }
}

export function setSession(user: MiniUser): void {
  try {
    localStorage.setItem(TOKEN_KEY, user.token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  } catch {
    /* ignore */
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  } catch {
    /* ignore */
  }
}

/* ------------------------------ 请求封装 ------------------------------ */

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: unknown
  auth?: boolean
  timeoutMs?: number
}

interface ApiResult<T> {
  code: number
  msg?: string
  data: T
}

export async function request<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', data, auth = true, timeoutMs = 20000 } = options
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (auth) {
    const token = getToken()
    if (token) headers.Authorization = 'Bearer ' + token
  }

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)

  let res: Response
  try {
    res = await fetch(getApiBase() + path, {
      method,
      headers,
      body: data === undefined ? undefined : JSON.stringify(data),
      signal: controller.signal
    })
  } catch (err: unknown) {
    const e = err as { name?: string }
    if (e && e.name === 'AbortError') throw new ApiError('请求超时，请检查网络后重试')
    throw new ApiError('网络异常，请检查网络，或到登录页「网络设置」检查电脑IP')
  } finally {
    window.clearTimeout(timer)
  }

  if (res.status === 401) {
    clearSession()
    if (!location.hash.startsWith('#/login')) location.hash = '#/login'
    throw new ApiError('登录已失效，请重新登录', 401)
  }

  let body: ApiResult<T> | null = null
  try {
    body = (await res.json()) as ApiResult<T>
  } catch {
    body = null
  }
  if (!body) throw new ApiError('服务返回异常（' + res.status + '），请稍后重试', res.status)
  if (body.code === 200) return body.data
  throw new ApiError(body.msg || '请求失败', body.code || res.status)
}

export function errMsg(err: unknown, fallback = '操作失败'): string {
  if (err instanceof Error && err.message) return err.message
  return fallback
}
