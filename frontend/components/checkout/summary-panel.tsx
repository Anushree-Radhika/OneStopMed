import { Package, ShoppingBag } from "lucide-react"

import { Separator } from "@/components/ui/separator"
import { money, type LineItem } from "@/lib/checkout-data"

type Props = { items: LineItem[]; subtotal: number; shipping: number; tax: number }

export function SummaryPanel({ items, subtotal, shipping, tax }: Props) {
  const rows = [
    ["Subtotal", subtotal],
    ["Shipping estimate", shipping],
    ["Tax estimate", tax],
  ] as const

  return (
    <div className="bg-muted/30 rounded-xl border p-6">
      <h2 className="mb-6 flex items-center gap-3 text-xl font-bold">
        <ShoppingBag className="text-primary h-5 w-5" /> Order Summary
      </h2>
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="bg-background flex items-start gap-4 rounded-lg border p-3">
            {item.image ? (
              <img src={item.image} alt={item.title} className="h-20 w-20 rounded-md border object-cover p-1" />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-md border text-xs text-muted-foreground">No image</div>
            )}
            <div className="flex-1 space-y-1">
              <p className="font-semibold">{item.title}</p>
              <p className="text-muted-foreground text-sm">{item.material} · Pack {item.size}</p>
              <p className="text-muted-foreground text-xs">Qty: {item.quantity}</p>
            </div>
            <p className="font-semibold">{money(item.price * item.quantity)}</p>
          </div>
        ))}
      </div>
      <Separator className="my-6" />
      <div className="space-y-3">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between text-sm">
            <span className="text-muted-foreground">{label}</span>
            <span className="font-medium">{money(value)}</span>
          </div>
        ))}
      </div>
      <Separator className="my-4" />
      <div className="flex items-center justify-between">
        <span className="text-lg font-bold">Total</span>
        <span className="text-2xl font-bold">{money(subtotal + shipping + tax)}</span>
      </div>
      <p className="bg-muted/50 mt-6 flex items-center gap-2 rounded-lg p-4 text-sm">
        <Package className="text-primary h-5 w-5" /> Your order qualifies for free standard shipping
      </p>
    </div>
  )
}
