import type {
  AdminUser,
  LoginResponse,
  OrderDetail,
  OrderListItem,
  OrderStatus,
  VoiceOrderResponse,
} from './admin-portal-types'

const TOKEN_KEY = 'harish_admin_token'
const ADMIN_KEY = 'harish_admin_user'

export function getApiBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_ADMIN_PORTAL_API_URL) {
    return process.env.NEXT_PUBLIC_ADMIN_PORTAL_API_URL.replace(/\/+$/, '')
  }
  const base = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/+$/, '')
  return `${base}/admin-portal`
}

export function getWsBaseUrl(): string {
  const explicit = (process.env.NEXT_PUBLIC_WS_URL || '').trim().replace(/\/+$/, '')
  if (explicit) return explicit
  const api = getApiBaseUrl()
  if (api.startsWith('https://')) return api.replace(/^https:\/\//, 'wss://')
  if (api.startsWith('http://')) return api.replace(/^http:\/\//, 'ws://')
  return 'ws://localhost:8000/admin-portal'
}

export const authStorage = {
  getToken(): string | null {
    if (typeof window === 'undefined') return null
    return window.localStorage.getItem(TOKEN_KEY)
  },
  getAdmin(): AdminUser | null {
    if (typeof window === 'undefined') return null
    const raw = window.localStorage.getItem(ADMIN_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as AdminUser
    } catch {
      return null
    }
  },
  save(token: string, admin: AdminUser) {
    window.localStorage.setItem(TOKEN_KEY, token)
    window.localStorage.setItem(ADMIN_KEY, JSON.stringify(admin))
  },
  clear() {
    window.localStorage.removeItem(TOKEN_KEY)
    window.localStorage.removeItem(ADMIN_KEY)
  },
}

async function apiFetch<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const { auth = true, ...rest } = options
  const token = auth ? authStorage.getToken() : null

  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...rest.headers,
    },
  })

  if (res.status === 401 && auth) {
    authStorage.clear()
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const detail = data?.detail
    const message =
      typeof detail === 'string'
        ? detail
        : detail?.message || `Request failed (${res.status})`
    throw new Error(message)
  }

  return data as T
}

export async function loginAdmin(email: string, password: string): Promise<LoginResponse> {
  return apiFetch<LoginResponse>('/auth/login', {
    method: 'POST',
    auth: false,
    body: JSON.stringify({ email, password }),
  })
}

export async function submitVoiceOrder(payload: {
  session_id?: string | null
  transcript: string
  customer_name?: string
  customer_email?: string
  customer_phone?: string
}): Promise<VoiceOrderResponse> {
  return apiFetch<VoiceOrderResponse>('/orders/from-voice', {
    method: 'POST',
    auth: false,
    body: JSON.stringify(payload),
  })
}

export async function fetchOrders(status?: OrderStatus | 'ALL'): Promise<OrderListItem[]> {
  const query = status && status !== 'ALL' ? `?status=${encodeURIComponent(status)}` : ''
  const data = await apiFetch<{ orders: OrderListItem[] }>(`/orders${query}`)
  return data.orders
}

export async function fetchOrderDetail(orderId: string): Promise<OrderDetail> {
  return apiFetch<OrderDetail>(`/orders/${encodeURIComponent(orderId)}`)
}

export async function shopApproveOrder(
  orderId: string,
  items: Array<{ medicine_id: string; approved_qty: number }>,
  customerEmail?: string,
): Promise<{ order: OrderDetail; email_sent_to: string }> {
  return apiFetch<{ order: OrderDetail; email_sent_to: string }>(
    `/orders/${encodeURIComponent(orderId)}/shop-approve`,
    {
      method: 'POST',
      body: JSON.stringify({
        items,
        customer_email: customerEmail || undefined,
      }),
    },
  )
}

export async function cancelOrder(orderId: string): Promise<{ order: OrderDetail }> {
  return apiFetch<{ order: OrderDetail }>(
    `/orders/${encodeURIComponent(orderId)}/cancel`,
    {
      method: 'POST',
    },
  )
}
