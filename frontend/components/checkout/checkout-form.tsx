"use client"

import type { FormEvent } from "react"
import { CreditCard, Lock, MapPin, Phone } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { money } from "@/lib/checkout-data"

import { Field } from "./field"
import { FormSection } from "./form-section"

export function CheckoutForm({
  total,
  onPlaceOrder,
}: {
  total: number
  onPlaceOrder: (details: { shippingAddress: string }) => void
}) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const parts = ["address", "city", "postal", "country"]
      .map((key) => String(form.get(key) || "").trim())
      .filter(Boolean)
    onPlaceOrder({ shippingAddress: parts.join(", ") })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <FormSection icon={Phone} title="Contact" subtitle="We'll reach you here for delivery updates">
        <Field label="Phone Number" id="phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" />
        <div className="flex items-center gap-2">
          <Checkbox id="terms" name="terms" required />
          <Label htmlFor="terms" className="text-muted-foreground">
            I agree to the Terms &amp; Conditions and Privacy Policy
          </Label>
        </div>
      </FormSection>

      <Separator />

      <FormSection icon={MapPin} title="Shipping Address" subtitle="Where should we deliver your order?">
        <Field label="Street Address" id="address" autoComplete="street-address" placeholder="123 Main Street" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="City" id="city" autoComplete="address-level2" placeholder="New York" />
          <Field label="Postal Code" id="postal" autoComplete="postal-code" placeholder="10001" />
          <Field label="Country" id="country" autoComplete="country-name" placeholder="USA" />
        </div>
      </FormSection>

      <Separator />

      {/* Demo only: in a real shop, replace these with your payment provider's secure fields. */}
      <FormSection icon={CreditCard} title="Payment Details" subtitle="Demo fields, do not enter a real card">
        <Field label="Card Number" id="card" inputMode="numeric" placeholder="1234 5678 9012 3456" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Expiration Date" id="expiry" placeholder="MM/YY" />
          <Field label="CVV" id="cvv" inputMode="numeric" placeholder="123" />
        </div>
      </FormSection>

      <Button type="submit" size="lg" className="h-12 w-full text-base">
        <Lock className="h-4 w-4" /> Place Order - {money(total)}
      </Button>
    </form>
  )
}
