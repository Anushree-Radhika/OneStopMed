import { Badge } from '@/components/ui/badge'
import type { OrderStatus } from '@/lib/admin-portal-types'

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  PENDING_SHOP_APPROVAL: {
    label: 'Pending Shop Approval',
    className: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  PENDING_CUSTOMER_CONFIRM: {
    label: 'Pending Customer Confirm',
    className: 'border-blue-200 bg-blue-50 text-blue-800',
  },
  CONFIRMED: {
    label: 'Confirmed',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  CANCELLED: {
    label: 'Cancelled',
    className: 'border-rose-200 bg-rose-50 text-rose-800',
  },
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const cfg = STATUS_CONFIG[status] || { label: status, className: '' }
  return (
    <Badge variant="outline" className={cfg.className}>
      {cfg.label}
    </Badge>
  )
}
