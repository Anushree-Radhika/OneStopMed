"use client"

import { CheckoutForm } from "@/components/checkout/checkout-form"
import { SummaryPanel } from "@/components/checkout/summary-panel"
import { lineItems, SHIPPING, TAX } from "@/lib/checkout-data"

export default function CheckoutPage() {
  const subtotal = lineItems.reduce((sum, i) => sum + i.price * i.quantity, 0)

  return (
    <section className="mx-auto w-full px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <h1 className="text-3xl font-bold">Checkout</h1>
      <p className="text-muted-foreground mt-2 mb-8">
        Complete your order by providing your payment details
      </p>
      <div className="bg-background grid gap-12 rounded-2xl border p-6 shadow-lg md:p-8 lg:grid-cols-2 lg:gap-16 lg:p-12">
        <CheckoutForm total={subtotal + SHIPPING + TAX} onPlaceOrder={() => alert("Demo order placed")} />
        <div className="lg:sticky lg:top-8 lg:h-fit">
          <SummaryPanel items={lineItems} subtotal={subtotal} shipping={SHIPPING} tax={TAX} />
        </div>
      </div>
    </section>
  )
}
