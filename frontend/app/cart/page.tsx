import { ShoppingCart } from "@/components/cart/shopping-cart"
import { initialItems } from "@/lib/cart-data"

export default function CartPage() {
  return (
    <section className="mx-auto w-full px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <ShoppingCart initialItems={initialItems} />
    </section>
  )
}
