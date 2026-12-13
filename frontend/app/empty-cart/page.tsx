import { EmptyState } from "@/components/empty-cart/empty-state"

export default function EmptyCartPage() {
  return (
    <section className="grid min-h-screen place-items-center px-4 py-16">
      <EmptyState
        eyebrow="Store"
        title="Your Shopping Cart is Empty"
        image="https://v3.material-tailwind.com/cart-illustration.png"
        actionLabel="Back to Store"
        href="/"
      />
    </section>
  )
}
