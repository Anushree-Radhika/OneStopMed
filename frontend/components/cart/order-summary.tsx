import { Lock, Tag, Truck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { money } from "@/lib/cart-data"

export function OrderSummary({ subtotal, onCheckout }: { subtotal: number; onCheckout?: () => void }) {
  return (
    <Card className="border-2">
      <CardHeader className="border-b">
        <CardTitle className="text-xl">Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-semibold">{money(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Shipping</span>
          <span className="font-semibold text-green-600">{money(0)}</span>
        </div>
        <Separator />
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Tag className="h-4 w-4" /> Promo Code
        </p>
        <div className="flex gap-2">
          <Input placeholder="Enter code" aria-label="Promo code" />
          <Button variant="outline">Apply</Button>
        </div>
        <Separator />
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold">Order Total</span>
          <span className="text-primary text-3xl font-bold">{money(subtotal)}</span>
        </div>
        <Button size="lg" className="w-full" onClick={onCheckout}>
          <Lock className="h-5 w-5" /> Proceed to Pay
        </Button>
      </CardContent>
      <CardFooter className="gap-3 text-green-700">
        <Truck className="h-5 w-5" />
        <p className="text-sm">Free shipping: delivery in 3-5 business days</p>
      </CardFooter>
    </Card>
  )
}
