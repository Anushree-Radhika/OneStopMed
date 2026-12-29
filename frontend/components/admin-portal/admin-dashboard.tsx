'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  LogOut,
  Mail,
  Mic,
  RefreshCw,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react'
import { StatusBadge } from '@/components/admin-portal/status-badge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  authStorage,
  cancelOrder,
  fetchOrderDetail,
  fetchOrders,
  loginAdmin,
  shopApproveOrder,
} from '@/lib/admin-portal-api'
import {
  ORDER_STATUSES,
  type AdminUser,
  type OrderDetail,
  type OrderListItem,
  type OrderStatus,
} from '@/lib/admin-portal-types'

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount)
}

function formatDate(iso?: string): string {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  } catch {
    return iso
  }
}

export function AdminDashboard() {
  const [admin, setAdmin] = useState<AdminUser | null>(null)
  const [authReady, setAuthReady] = useState(false)

  // Login form state
  const [email, setEmail] = useState('admin@harishmedical.in')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState<string | null>(null)
  const [loginBusy, setLoginBusy] = useState(false)

  // Orders list state
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL')
  const [orders, setOrders] = useState<OrderListItem[]>([])
  const [loadingOrders, setLoadingOrders] = useState(false)
  const [listError, setListError] = useState<string | null>(null)

  // Selected order drawer state
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detail, setDetail] = useState<OrderDetail | null>(null)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [editedQty, setEditedQty] = useState<Record<string, number>>({})
  const [customerEmailOverride, setCustomerEmailOverride] = useState('')
  const [actionBusy, setActionBusy] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  )

  useEffect(() => {
    const savedAdmin = authStorage.getAdmin()
    const savedToken = authStorage.getToken()
    if (savedAdmin && savedToken) {
      setAdmin(savedAdmin)
    }
    setAuthReady(true)
  }, [])

  const loadOrders = useCallback(async () => {
    if (!authStorage.getToken()) return
    setLoadingOrders(true)
    setListError(null)
    try {
      const data = await fetchOrders(statusFilter)
      setOrders(data)
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Failed to load orders')
    } finally {
      setLoadingOrders(false)
    }
  }, [statusFilter])

  useEffect(() => {
    if (admin) {
      loadOrders()
    }
  }, [admin, loadOrders])

  const openOrder = async (orderId: string) => {
    setSelectedId(orderId)
    setLoadingDetail(true)
    setFeedback(null)
    try {
      const data = await fetchOrderDetail(orderId)
      setDetail(data)
      const initialQty: Record<string, number> = {}
      for (const item of data.items) {
        initialQty[item.medicine_id] =
          item.approved_qty !== null ? item.approved_qty : item.requested_qty
      }
      setEditedQty(initialQty)
      setCustomerEmailOverride(data.customer?.email || '')
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load order details',
      })
    } finally {
      setLoadingDetail(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginBusy(true)
    setLoginError(null)
    try {
      const res = await loginAdmin(email, password)
      authStorage.save(res.access_token, res.admin)
      setAdmin(res.admin)
      setPassword('')
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoginBusy(false)
    }
  }

  const handleLogout = () => {
    authStorage.clear()
    setAdmin(null)
    setOrders([])
    setSelectedId(null)
    setDetail(null)
  }

  const recalculatedTotal = useMemo(() => {
    if (!detail) return 0
    return detail.items.reduce((sum, item) => {
      const q = editedQty[item.medicine_id] ?? item.requested_qty
      return sum + item.unit_price * q
    }, 0)
  }, [detail, editedQty])

  const handleApproveAndSend = async () => {
    if (!detail) return
    setActionBusy(true)
    setFeedback(null)
    try {
      const payload = detail.items.map((item) => ({
        medicine_id: item.medicine_id,
        approved_qty: editedQty[item.medicine_id] ?? item.requested_qty,
      }))
      const res = await shopApproveOrder(detail.order_id, payload, customerEmailOverride)
      setDetail(res.order)
      setFeedback({
        type: 'success',
        text: `Approved & bill emailed to ${res.email_sent_to}`,
      })
      await loadOrders()
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to approve & send bill',
      })
    } finally {
      setActionBusy(false)
    }
  }

  const handleCancelOrder = async () => {
    if (!detail) return
    setActionBusy(true)
    setFeedback(null)
    try {
      const res = await cancelOrder(detail.order_id)
      setDetail(res.order)
      setFeedback({ type: 'success', text: `Order ${detail.order_id} cancelled.` })
      await loadOrders()
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to cancel order',
      })
    } finally {
      setActionBusy(false)
    }
  }

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        Loading workspace...
      </div>
    )
  }

  if (!admin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
        <div className="mb-6 flex items-center gap-2.5 text-slate-900">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-semibold leading-tight">Harish Voice-to-Order</p>
            <p className="text-xs text-slate-500">Retail Medical Shop &amp; Wholesaler</p>
          </div>
        </div>

        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Shopkeeper Sign In</CardTitle>
            <CardDescription>
              Sign in with your pharmacist admin account to review voice orders.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  required
                />
              </div>
              {loginError && (
                <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}
              <Button type="submit" className="w-full" disabled={loginBusy}>
                {loginBusy ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
            <div className="mt-5 border-t border-slate-100 pt-4 text-center">
              <Link
                href="/admin-portal/order"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-800"
              >
                <Mic className="h-3.5 w-3.5" />
                Open Customer Voice Order Page
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
              <ClipboardList className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-slate-900">
                Harish Voice-to-Order · Admin
              </h1>
              <p className="text-xs text-slate-500">
                Signed in as {admin.name} ({admin.role})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/admin-portal/order">
              <Button variant="outline" size="sm">
                <Mic className="h-3.5 w-3.5 text-teal-700" />
                Live Voice Order
              </Button>
            </Link>
            <Button variant="outline" size="sm" onClick={loadOrders} disabled={loadingOrders}>
              <RefreshCw className={`h-3.5 w-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Status Filter Pills */}
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {(['ALL', ...ORDER_STATUSES] as const).map((st) => {
            const active = statusFilter === st
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {st === 'ALL' ? 'All Orders' : st.replace(/_/g, ' ')}
              </button>
            )
          })}
        </div>

        {listError && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{listError}</span>
          </div>
        )}

        {/* Orders Table */}
        <Card>
          <CardHeader className="border-b border-slate-100 pb-4">
            <CardTitle>Voice Orders</CardTitle>
            <CardDescription>
              Select any order to inspect the call transcript, verify live stock, edit approved
              quantities, and dispatch the 1-click confirmation email.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Order ID</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Items</th>
                    <th className="px-5 py-3">Total Bill</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">
                        {loadingOrders ? 'Loading orders...' : 'No orders found for this filter.'}
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr
                        key={order.order_id}
                        onClick={() => openOrder(order.order_id)}
                        className={`cursor-pointer transition-colors hover:bg-slate-50 ${
                          selectedId === order.order_id ? 'bg-teal-50/40' : ''
                        }`}
                      >
                        <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900">
                          {order.order_id}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-slate-900">{order.customer_name}</div>
                          <div className="text-xs text-slate-500">
                            {order.customer_email || order.customer_phone || 'No contact'}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">{order.item_count}</td>
                        <td className="px-5 py-3.5 font-medium text-slate-900">
                          {formatINR(order.total_bill)}
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-500">
                          {formatDate(order.created_at)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Order Detail Slide-Over Drawer */}
      {selectedId && (
        <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/30 backdrop-blur-[1px]">
          <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="font-mono text-base font-semibold text-slate-900">
                    {selectedId}
                  </h2>
                  {detail && <StatusBadge status={detail.status} />}
                </div>
                <p className="text-xs text-slate-500">
                  Created {detail ? formatDate(detail.created_at) : '...'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedId(null)
                  setDetail(null)
                }}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {loadingDetail || !detail ? (
                <p className="text-sm text-slate-500">Loading order details...</p>
              ) : (
                <>
                  {feedback && (
                    <div
                      className={`flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${
                        feedback.type === 'success'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-rose-200 bg-rose-50 text-rose-800'
                      }`}
                    >
                      {feedback.type === 'success' ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      ) : (
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      )}
                      <span>{feedback.text}</span>
                    </div>
                  )}

                  {/* Customer & Email */}
                  <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-medium text-slate-500">Customer</p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900">
                        {detail.customer?.name || 'Walk-in Customer'}
                      </p>
                      {detail.customer?.phone && (
                        <p className="text-xs text-slate-600">{detail.customer.phone}</p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="cust-email">Bill Recipient Email</Label>
                      <Input
                        id="cust-email"
                        type="email"
                        value={customerEmailOverride}
                        onChange={(e) => setCustomerEmailOverride(e.target.value)}
                        placeholder="customer@example.com"
                        disabled={detail.status === 'CONFIRMED' || detail.status === 'CANCELLED'}
                      />
                    </div>
                  </div>

                  {/* Call Session & Transcript */}
                  <div className="rounded-xl border border-slate-200 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Voice Transcript
                      </p>
                      {detail.call_session && (
                        <Badge variant="outline">
                          {detail.call_session.session_id} · {detail.call_session.duration_sec}s
                        </Badge>
                      )}
                    </div>
                    <p className="rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-800">
                      {detail.transcript || detail.call_session?.transcript || 'No transcript.'}
                    </p>
                  </div>

                  {/* Order Items */}
                  <div className="rounded-xl border border-slate-200">
                    <div className="border-b border-slate-100 px-4 py-3">
                      <p className="text-sm font-semibold text-slate-900">
                        Itemized Bill &amp; Live Stock Check
                      </p>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-100 bg-slate-50 text-xs text-slate-500">
                          <tr>
                            <th className="px-4 py-2.5">Medicine</th>
                            <th className="px-4 py-2.5 text-center">Stock</th>
                            <th className="px-4 py-2.5 text-center">Req</th>
                            <th className="px-4 py-2.5 text-center">Approved</th>
                            <th className="px-4 py-2.5 text-right">Line Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {detail.items.map((item) => {
                            const appQty = editedQty[item.medicine_id] ?? item.requested_qty
                            const lowStock = appQty > item.stock_qty
                            const editable =
                              detail.status === 'PENDING_SHOP_APPROVAL' ||
                              detail.status === 'PENDING_CUSTOMER_CONFIRM'
                            return (
                              <tr key={item.medicine_id}>
                                <td className="px-4 py-3">
                                  <div className="font-medium text-slate-900">{item.name}</div>
                                  <div className="text-xs text-slate-500">
                                    {formatINR(item.unit_price)} / unit
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <Badge
                                    variant="outline"
                                    className={lowStock ? 'border-rose-200 bg-rose-50 text-rose-800' : ''}
                                  >
                                    {item.stock_qty}
                                  </Badge>
                                </td>
                                <td className="px-4 py-3 text-center text-slate-600">
                                  {item.requested_qty}
                                </td>
                                <td className="px-4 py-3 text-center">
                                  {editable ? (
                                    <Input
                                      type="number"
                                      min={0}
                                      className="mx-auto h-8 w-20 text-center"
                                      value={appQty}
                                      onChange={(e) => {
                                        const val = Math.max(0, Number(e.target.value) || 0)
                                        setEditedQty((prev) => ({
                                          ...prev,
                                          [item.medicine_id]: val,
                                        }))
                                      }}
                                    />
                                  ) : (
                                    <span className="font-semibold">{appQty}</span>
                                  )}
                                </td>
                                <td className="px-4 py-3 text-right font-medium text-slate-900">
                                  {formatINR(item.unit_price * appQty)}
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                        <tfoot className="border-t border-slate-200 bg-slate-50">
                          <tr>
                            <td colSpan={4} className="px-4 py-3 text-right font-semibold">
                              Recalculated Total Bill
                            </td>
                            <td className="px-4 py-3 text-right text-base font-bold text-slate-900">
                              {formatINR(recalculatedTotal)}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>

            {detail && (
              <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4">
                <Button
                  variant="outline"
                  disabled={
                    actionBusy ||
                    detail.status === 'CONFIRMED' ||
                    detail.status === 'CANCELLED'
                  }
                  onClick={handleCancelOrder}
                  className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                >
                  <XCircle className="h-4 w-4" />
                  Cancel Order
                </Button>

                <Button
                  disabled={
                    actionBusy ||
                    detail.status === 'CONFIRMED' ||
                    detail.status === 'CANCELLED'
                  }
                  onClick={handleApproveAndSend}
                >
                  <Mail className="h-4 w-4" />
                  {actionBusy ? 'Sending...' : 'Approve & Send Bill'}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
