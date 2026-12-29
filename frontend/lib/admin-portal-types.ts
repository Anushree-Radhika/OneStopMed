export const ORDER_STATUSES = [
  'PENDING_SHOP_APPROVAL',
  'PENDING_CUSTOMER_CONFIRM',
  'CONFIRMED',
  'CANCELLED',
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export interface AdminUser {
  admin_id: string
  name: string
  email: string
  role: string
}

export interface LoginResponse {
  access_token: string
  token_type: string
  admin: AdminUser
}

export interface Customer {
  customer_id: string
  name: string
  phone: string
  email: string
  created_at: string
}

export interface OrderItem {
  order_id: string
  medicine_id: string
  name: string
  category?: string
  manufacturer?: string
  stock_qty: number
  requested_qty: number
  approved_qty: number | null
  unit_price: number
  line_total: number
}

export interface CallSession {
  session_id: string
  order_id: string
  customer_id: string
  started_at: string
  created_at: string
  ended_at: string
  duration_sec: number
  transcript: string
  status: string
}

export interface OrderListItem {
  order_id: string
  customer_id: string
  customer_name: string
  customer_email: string
  customer_phone: string
  item_count: number
  total_bill: number
  status: OrderStatus
  transcript: string
  created_at: string
}

export interface OrderDetail {
  order_id: string
  customer_id: string
  status: OrderStatus
  transcript: string
  total_bill: number
  created_at: string
  shop_approved_at?: string
  shop_approved_by?: string
  customer_confirmed_at?: string
  cancelled_at?: string
  confirm_token?: string
  confirm_expires_at?: string
  customer: Customer | null
  items: OrderItem[]
  call_session: CallSession | null
}

export interface VoiceOrderResponse {
  order: OrderDetail
  extracted_provider: string
  unmatched_items: Array<{
    spoken_name: string
    quantity: number
    best_score: number
  }>
}
