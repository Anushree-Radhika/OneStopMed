"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { CheckCircle2 } from "lucide-react"
import { CheckoutForm } from "@/components/checkout/checkout-form"
import { SummaryPanel } from "@/components/checkout/summary-panel"
import { SHIPPING, TAX } from "@/lib/checkout-data"
import type { LineItem } from "@/lib/checkout-data"
import { API_BASE_URL } from "@/lib/api"

export default function CheckoutPage() {
  const [items, setItems] = useState<LineItem[]>([])
  const [placedOrderId, setPlacedOrderId] = useState<number | null>(null)

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/cart`, { credentials: "include" })
      .then((response) => response.ok ? response.json() : [])
      .then((cart: Array<{ id: number; name: string; manufacturer: string; subCategory: string; price: number; quantity: number; imageUrl: string }>) => {
        setItems(cart.map((item) => ({
          id: String(item.id),
          title: item.name,
          material: item.manufacturer,
          size: item.subCategory,
          price: item.price,
          quantity: item.quantity,
          image: item.imageUrl,
        })))
      })
  }, [])

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)

  if (placedOrderId !== null) {
    return (
      <section className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-16 text-center sm:px-6">
        <CheckCircle2 className="mb-4 h-16 w-16 text-primary" />
        <h1 className="text-3xl font-bold">Order Placed</h1>
        <p className="text-muted-foreground mt-2">
          Your order <span className="font-semibold text-foreground">#{placedOrderId}</span> has been placed successfully.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/orders"
            className="bg-primary text-primary-foreground rounded-md px-5 py-2.5 text-sm font-medium"
          >
            Track Your Order
          </Link>
          <Link
            href="/simple-product-list"
            className="rounded-md border px-5 py-2.5 text-sm font-medium"
          >
            Continue Shopping
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto w-full px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <h1 className="text-3xl font-bold">Checkout</h1>
      <p className="text-muted-foreground mt-2 mb-8">Complete your order by providing your payment details</p>
      <div className="bg-background grid gap-12 rounded-2xl border p-6 shadow-lg md:p-8 lg:grid-cols-2 lg:gap-16 lg:p-12">
        <CheckoutForm
          total={subtotal + SHIPPING + TAX}
          onPlaceOrder={async ({ shippingAddress }) => {
            const response = await fetch(`${API_BASE_URL}/api/orders`, {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                shipping_address: shippingAddress,
                items: items.map((item) => ({
                  medicine_id: Number(item.id),
                  quantity: item.quantity,
                  unit_price: item.price,
                })),
              }),
            })
            if (response.ok) {
              const data = await response.json().catch(() => null)
              setItems([])
              setPlacedOrderId(data?.id ?? 0)
              return
            }
            if (response.status === 401) {
              alert("Sign in and try again")
              return
            }
            const error = await response.json().catch(() => null)
            alert(error?.detail || `Unable to place order (${response.status})`)
          }}
        />
        <div className="lg:sticky lg:top-8 lg:h-fit">
          <SummaryPanel items={items} subtotal={subtotal} shipping={SHIPPING} tax={TAX} />
        </div>
      </div>
    </section>
  )
}
