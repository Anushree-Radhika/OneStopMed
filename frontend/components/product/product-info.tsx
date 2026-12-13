"use client"

import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import type { Product } from "@/lib/product-data"

import { ColorSelector } from "./color-selector"
import { FavoriteButton } from "./favorite-button"
import { SizeSelector } from "./size-selector"
import { StarRating } from "./star-rating"

export type Selection = { size: string; color: string }

type Props = { product: Product; onAddToCart?: (selection: Selection) => void }

export function ProductInfo({ product, onAddToCart }: Props) {
  const [size, setSize] = useState(product.sizes.includes("M") ? "M" : (product.sizes[0] ?? ""))
  const [color, setColor] = useState(product.colors[0]?.name ?? "")
  const [favorite, setFavorite] = useState(false)
  const wishlistId = `detail-${product.name}`

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("wishlist") ?? "[]") as Array<{ id: string }>
    setFavorite(saved.some((item) => item.id === wishlistId))
  }, [wishlistId])

  const toggleFavorite = () => {
    const saved = JSON.parse(localStorage.getItem("wishlist") ?? "[]") as Array<{
      id: string
      name: string
      price: string
      image: string
    }>
    const exists = saved.some((item) => item.id === wishlistId)
    const next = exists
      ? saved.filter((item) => item.id !== wishlistId)
      : [...saved, { id: wishlistId, name: product.name, price: product.price, image: product.image }]

    localStorage.setItem("wishlist", JSON.stringify(next))
    setFavorite(!exists)
  }

  return (
    <div className="space-y-6 md:p-2">
      <h1 className="text-3xl font-bold">{product.name}</h1>
      <p className="text-primary text-3xl font-bold">{product.price}</p>
      <p className="text-muted-foreground leading-relaxed">{product.description}</p>
      <StarRating rating={product.rating} reviewCount={product.reviewCount} />
      <SizeSelector sizes={product.sizes} value={size} onChange={setSize} />
      <ColorSelector colors={product.colors} value={color} onChange={setColor} />
      <div className="flex items-center gap-3 pt-2">
        <Button
          size="lg"
          className="w-full max-w-sm"
          onClick={() => onAddToCart?.({ size, color })}
        >
          Add to Cart
        </Button>
        <FavoriteButton active={favorite} onToggle={toggleFavorite} />
      </div>
    </div>
  )
}
