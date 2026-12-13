import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { Heart } from "lucide-react"
import { useEffect, useState } from "react"
import { COLORS, type Product } from "../../lib/data"

export function ProductCard({ product }: { product: Product }) {
  const [wishlist, setWishlist] = useState<string[]>([])

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("wishlist") ?? "[]") as Array<{ id: string }>
    setWishlist(saved.map((item) => item.id))
  }, [])

  const toggleWishlist = () => {
    const id = `filtered-${product.id}`
    const saved = JSON.parse(localStorage.getItem("wishlist") ?? "[]") as Array<{
      id: string
      name: string
      price: string
      image: string
    }>
    const exists = saved.some((item) => item.id === id)
    const next = exists
      ? saved.filter((item) => item.id !== id)
      : [...saved, { id, name: product.name, price: `$${product.price}`, image: product.image ?? "" }]

    localStorage.setItem("wishlist", JSON.stringify(next))
    setWishlist(next.map((item) => item.id))
  }

  return (
    <Card className="h-full gap-0 overflow-hidden py-0 transition-shadow hover:shadow-lg">
      <div className="relative aspect-[4/5] w-full bg-muted">
        <button
          type="button"
          aria-label={wishlist.includes(`filtered-${product.id}`) ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wishlist.includes(`filtered-${product.id}`)}
          onClick={toggleWishlist}
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border bg-background shadow-sm"
        >
          <Heart className={`h-5 w-5 ${wishlist.includes(`filtered-${product.id}`) ? "fill-red-500 text-red-500" : "text-muted-foreground"}`} />
        </button>
        <Link href="/product" className="block h-full">
        {product.image ? (
          <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No image</div>
        )}
        {product.onSale && (
          <span className="absolute left-3 top-3 rounded-full bg-foreground px-2.5 py-0.5 text-xs text-background">Sale</span>
        )}
        </Link>
      </div>
      <CardContent className="space-y-2 p-4">
        <p className="text-xs text-muted-foreground">{product.subCategory}</p>
        <h3 className="font-semibold">{product.name}</h3>
        <div className="flex items-center justify-between">
          <span className="font-medium">${product.price.toLocaleString("en-US")}</span>
          <div className="flex gap-1.5">
            {product.colors.map((color) => (
              <span key={color} title={color} className="h-4 w-4 rounded-full border" style={{ backgroundColor: COLORS[color] }} />
            ))}
          </div>
        </div>
        {!product.inStock && <p className="text-xs text-destructive">Out of stock</p>}
      </CardContent>
    </Card>
  )
}
