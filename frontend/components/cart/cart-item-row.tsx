import { X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { money, type CartItem } from "@/lib/cart-data"

type Props = {
  item: CartItem
  onQuantityChange: (id: string, quantity: number) => void
  onRemove: (id: string) => void
}

export function CartItemRow({ item, onQuantityChange, onRemove }: Props) {
  return (
    <div className="flex flex-col gap-6 p-6 sm:flex-row">
      <div className="bg-muted/50 h-36 w-36 shrink-0 overflow-hidden rounded-xl p-3">
        {item.image ? (
          <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-center text-xs text-muted-foreground">No image</div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h4 className="text-xl font-bold">{item.name}</h4>
            <p className="text-muted-foreground mt-1.5 text-sm">{item.material}</p>
          </div>
          <Button size="icon" variant="ghost" aria-label={`Remove ${item.name}`}
            className="text-muted-foreground hover:text-destructive rounded-full"
            onClick={() => onRemove(item.id)}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="px-3 py-1">Pack: {item.size}</Badge>
          <Badge className="border-green-200 bg-green-50 px-3 py-1 text-green-700">In Stock</Badge>
        </div>
        <div className="mt-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-muted-foreground text-sm font-medium">Quantity:</span>
            <Select value={String(item.quantity)} onValueChange={(v) => onQuantityChange(item.id, Number(v))}>
              <SelectTrigger className="w-28" aria-label="Quantity">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5].map((n) => (
                  <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <p className="text-primary text-2xl font-bold">{money(item.price * item.quantity)}</p>
        </div>
      </div>
    </div>
  )
}
