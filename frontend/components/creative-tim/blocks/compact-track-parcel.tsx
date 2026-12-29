"use client"

import {
  CheckCircle,
  Home,
  Truck,
  XCircle,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export type TrackOrderItem = {
  medicineId: number
  name: string
  quantity: number
  unitPrice: number
}

export type TrackOrder = {
  id: number
  status: string
  createdAt: string
  shippingAddress?: string
  items: TrackOrderItem[]
}

const STAGES = [
  { key: "delivered", label: "Delivered", icon: Home },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "placed", label: "Order Placed", icon: CheckCircle },
]

function getStageLevel(status: string): number {
  const s = status.trim().toLowerCase()
  if (s === "delivered") return 3
  if (s === "shipped") return 2
  if (s === "cancelled" || s === "canceled") return -1
  return 1
}

export default function CompactTrackParcel({
  order,
  onCancelOrder,
}: {
  order?: TrackOrder
  onCancelOrder?: (orderId: number) => void
}) {
  if (!order) {
    return (
      <Card className="mx-auto w-full p-6 text-center text-muted-foreground">
        No order selected to track.
      </Card>
    )
  }
  const placedDate = new Date(order.createdAt).toLocaleString()
  const level = getStageLevel(order.status)
  const isCancelled = level === -1
  const canCancel = !isCancelled && level < 3
  const total = (order.items || []).reduce(
    (sum, item) => sum + Number(item.unitPrice || 0) * Number(item.quantity || 0),
    0,
  )

  return (
    <Card className="mx-auto w-full p-2 sm:p-4">
      <CardHeader className="m-0 flex w-full flex-wrap items-start justify-between gap-4 p-4">
        <div>
          <h2 className="text-3xl font-bold">Track your parcel #{order.id}</h2>
          <p className="text-muted-foreground my-2">
            Order placed on <strong>{placedDate}</strong>
          </p>
          <p className="text-muted-foreground">
            Status: <strong className="capitalize">{order.status.trim().toLowerCase() === "new" ? "Order Placed" : order.status}</strong>
          </p>
        </div>
        {(canCancel || isCancelled) && onCancelOrder && (
          <Button
            variant={isCancelled ? "outline" : "destructive"}
            size="sm"
            disabled={isCancelled}
            onClick={() => onCancelOrder(order.id)}
          >
            {isCancelled ? "Cancelled" : "Cancel Order"}
          </Button>
        )}
      </CardHeader>
      <CardContent className="grid gap-6 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.75fr)]">
        <div className="space-y-6">
          {isCancelled ? (
            <>
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="bg-destructive flex h-10 w-10 items-center justify-center rounded-full">
                    <XCircle className="h-5 w-5 text-white" />
                  </div>
                  <div className="bg-border my-2 w-0.5 flex-1" />
                </div>
                <div className="pb-6">
                  <p className="font-semibold text-destructive">Cancelled</p>
                  <p className="text-muted-foreground mt-1 text-sm">This order was cancelled.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="bg-primary flex h-10 w-10 items-center justify-center rounded-full">
                    <CheckCircle className="h-5 w-5 text-white" />
                  </div>
                </div>
                <div>
                  <p className="font-semibold">Order Placed</p>
                  <p className="text-muted-foreground mt-1 text-sm">{placedDate}</p>
                </div>
              </div>
            </>
          ) : (
            STAGES.map((stage, index) => {
              const stageRank = STAGES.length - index // 4=Delivered, 3=Shipped, 2=Confirmed, 1=Placed
              const active = level >= stageRank
              const Icon = stage.icon
              const isLast = index === STAGES.length - 1
              return (
                <div key={stage.key} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full ${
                        active ? "bg-primary text-white" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    {!isLast && (
                      <div className={`my-2 w-0.5 flex-1 ${active ? "bg-primary" : "bg-border"}`} />
                    )}
                  </div>
                  <div className={isLast ? "" : "pb-6"}>
                    <p className={`font-semibold ${active ? "" : "text-muted-foreground"}`}>{stage.label}</p>
                    <p className="text-muted-foreground mt-1 text-sm">
                      {stage.key === "placed" ? placedDate : active ? "Completed" : "Pending"}
                    </p>
                  </div>
                </div>
              )
            })
          )}
        </div>

        <div className="grid gap-6 content-start">
          <Card className="rounded-md p-2">
            <CardHeader className="px-4 pb-2">
              <p className="font-semibold">Shipping Address</p>
            </CardHeader>
            <CardContent className="px-4 text-sm text-muted-foreground">
              <p>{order.shippingAddress || "No shipping address provided"}</p>
            </CardContent>
          </Card>

          <Card className="rounded-md p-2">
            <CardHeader className="px-4 pb-2">
              <p className="font-semibold">Order Summary</p>
            </CardHeader>
            <CardContent className="space-y-3 px-4 text-sm">
              {(order.items || []).map((item, idx) => (
                <div key={`${order.id}-${item.medicineId}-${idx}`} className="flex justify-between gap-4">
                  <p className="text-muted-foreground">{item.name} × {item.quantity}</p>
                  <p className="text-muted-foreground">
                    ₹{(Number(item.unitPrice || 0) * Number(item.quantity || 0)).toFixed(2)}
                  </p>
                </div>
              ))}
              <hr />
              <div className="flex justify-between font-semibold">
                <p>Order Total</p>
                <p>₹{total.toFixed(2)}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </CardContent>
    </Card>
  )
}
