"use client"

import { Fragment, useState } from "react"
import { ShoppingBag } from "lucide-react"
import { useRouter } from "next/navigation"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { CartItem } from "@/lib/cart-data"

import { CartItemRow } from "./cart-item-row"
import { OrderSummary } from "./order-summary"
import { EmptyState } from "@/components/empty-cart/empty-state"

export function ShoppingCart({
  initialItems,
  onQuantityChange,
  onRemove,
}: {
  initialItems: CartItem[]
  onQuantityChange?: (id: string, quantity: number) => void
  onRemove?: (id: string) => void
}) {
  const router = useRouter()
  const [items, setItems] = useState(initialItems)
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)

  const setQuantity = (id: string, quantity: number) => {
    if (onQuantityChange) onQuantityChange(id, quantity)
    else setItems((list) => list.map((i) => (i.id === id ? { ...i, quantity } : i)))
  }
  const remove = (id: string) => {
    if (onRemove) onRemove(id)
    else setItems((list) => list.filter((i) => i.id !== id))
  }

  return (
    <Card className="rounded-2xl shadow-lg">
      <CardHeader className="justify-items-center">
        <ShoppingBag className="text-primary h-8 w-8" />
        <CardTitle className="text-4xl">Shopping Cart</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <div className="py-4">
            <EmptyState
              eyebrow="Cart"
              title="Your Shopping Cart is Empty"
              image="https://v3.material-tailwind.com/cart-illustration.png"
              actionLabel="Back to Store"
              href="/"
            />
          </div>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-3">
            <Card className="border-2 lg:col-span-2">
              <CardHeader className="border-b">
                <CardTitle className="text-xl">Cart Items ({items.length})</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {items.map((item, index) => (
                  <Fragment key={item.id}>
                    {index > 0 && <Separator />}
                    <CartItemRow item={item} onQuantityChange={setQuantity} onRemove={remove} />
                  </Fragment>
                ))}
              </CardContent>
            </Card>
            <div className="lg:sticky lg:top-4">
              <OrderSummary subtotal={subtotal} onCheckout={() => router.push("/checkout")} />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
