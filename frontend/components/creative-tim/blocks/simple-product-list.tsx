"use client"

import * as React from "react"
import { ArrowRight, Heart } from "lucide-react"
import { useRouter } from "next/navigation"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { API_BASE_URL } from "@/lib/api"

type Medicine = {
  id: number
  name: string
  composition: string
  price: number
  image?: string
}

type MedicineApi = {
  id: number
  productName: string
  composition: string | null
  price: number | null
  imageUrl: string | null
}

export default function SimpleProductList() {
  const router = useRouter()
  const [products, setProducts] = React.useState<Medicine[]>([])
  const [wishlist, setWishlist] = React.useState<string[]>([])
  const [catalogueError, setCatalogueError] = React.useState<string | null>(null)

  React.useEffect(() => {
    const controller = new AbortController()

    fetch(`${API_BASE_URL}/api/medicines?page=0&size=4`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Medicine request failed (${response.status})`)
        return response.json() as Promise<{ content: MedicineApi[] }>
      })
      .then((page) => {
        setProducts(
          page.content.map((medicine) => ({
            id: medicine.id,
            name: medicine.productName,
            composition: medicine.composition || "Composition unavailable",
            price: Number(medicine.price || 0),
            image: medicine.imageUrl || undefined,
          })),
        )
        setCatalogueError(null)
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return
        setCatalogueError(error instanceof Error ? error.message : "Could not load medicines")
      })

    fetch(`${API_BASE_URL}/api/wishlist`, { credentials: "include", signal: controller.signal })
      .then((response) => (response.ok ? response.json() : []))
      .then((saved: Array<{ name: string }>) => setWishlist(saved.map((item) => item.name)))
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === "AbortError")) setWishlist([])
      })

    return () => controller.abort()
  }, [])

  const toggleWishlist = (product: Medicine) => {
    const exists = wishlist.includes(product.name)
    fetch(
      exists
        ? `${API_BASE_URL}/api/wishlist/name/${encodeURIComponent(product.name)}`
        : `${API_BASE_URL}/api/wishlist`,
      {
        method: exists ? "DELETE" : "POST",
        credentials: "include",
        headers: exists ? undefined : { "Content-Type": "application/json" },
        body: exists ? undefined : JSON.stringify({ name: product.name }),
      },
    ).then(() => setWishlist((current) =>
      exists ? current.filter((name) => name !== product.name) : [...current, product.name],
    ))
  }

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="mb-10 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold md:text-3xl">Medicine catalogue</h2>
          <Button variant="ghost" className="gap-2" onClick={() => router.push("/simple-product-list")}>
            See all <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
        {catalogueError && (
          <p role="alert" className="mb-6 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {catalogueError}
          </p>
        )}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <Card
              key={product.id}
              role="link"
              tabIndex={0}
              onClick={() => router.push(`/product?id=${product.id}`)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault()
                  router.push(`/product?id=${product.id}`)
                }
              }}
              className="group cursor-pointer overflow-hidden transition-all hover:shadow-lg"
            >
              <CardContent className="p-0">
                <div className="relative p-6">
                  <button
                    type="button"
                    aria-label={wishlist.includes(product.name) ? "Remove from wishlist" : "Add to wishlist"}
                    aria-pressed={wishlist.includes(product.name)}
                    onClick={(event) => {
                      event.stopPropagation()
                      toggleWishlist(product)
                    }}
                    className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border bg-background shadow-sm"
                  >
                    <Heart className={`h-5 w-5 ${wishlist.includes(product.name) ? "fill-primary text-primary" : "text-muted-foreground"}`} />
                  </button>
                  {product.image ? (
                    <img src={product.image} alt={product.name} className="mx-auto h-64 w-auto object-contain transition-transform duration-300 group-hover:scale-105" />
                  ) : (
                    <div className="mx-auto flex h-64 items-center justify-center rounded-lg bg-muted text-sm text-muted-foreground">Image unavailable</div>
                  )}
                </div>
                <div className="space-y-4 p-6">
                  <Badge variant="outline" className="max-w-full text-xs font-normal whitespace-normal leading-snug">
                    {product.composition}
                  </Badge>
                  <h3 className="text-lg font-semibold">{product.name}</h3>
                  <p className="text-xl font-bold">₹{product.price.toFixed(2)}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
