import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { Heart } from "lucide-react"
import { useEffect, useState } from "react"
import { API_BASE_URL } from "@/lib/api"
export type Product = {
  id: number
  name: string
  category: string
  manufacturer: string
  subCategory: string
  price: number
  inStock: boolean
  onSale: boolean
  image?: string
}

export function ProductCard({ product }: { product: Product }) {
  const [wishlist, setWishlist] = useState<number[]>([])

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/wishlist`, { credentials: "include" })
      .then((response) => response.ok ? response.json() : [])
      .then((saved: Array<{ id: number }>) => setWishlist(saved.map((item) => Number(item.id))))
      .catch(() => setWishlist([]))
  }, [])

  const toggleWishlist = () => {
    const exists = wishlist.includes(product.id)
    fetch(`${API_BASE_URL}/api/wishlist/${product.id}`, {
      method: exists ? "DELETE" : "PUT",
      credentials: "include",
    })
      .then((response) => {
        if (response.ok) setWishlist((current) => exists ? current.filter((id) => id !== product.id) : [...current, product.id])
      })
      .catch(() => undefined)
  }

  return (
    <Card className="h-full gap-0 overflow-hidden py-0 transition-shadow hover:shadow-lg">
      <div className="relative aspect-[4/5] w-full bg-muted">
        <button
          type="button"
          aria-label={wishlist.includes(product.id) ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wishlist.includes(product.id)}
          onClick={toggleWishlist}
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border bg-background shadow-sm"
        >
          <Heart className={`h-5 w-5 ${wishlist.includes(product.id) ? "fill-red-500 text-red-500" : "text-muted-foreground"}`} />
        </button>
        <Link href={`/product?id=${product.id}`} className="block h-full">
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
          {product.inStock && (
            <span className="text-xs font-medium text-emerald-700">In stock</span>
          )}
        </div>
        {!product.inStock && <p className="text-xs text-destructive">Out of stock</p>}
      </CardContent>
    </Card>
  )
}
