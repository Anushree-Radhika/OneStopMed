"use client"

import { useEffect, useState } from "react"
import { API_BASE_URL } from "@/lib/api"

import { Button } from "@/components/ui/button"

import { FavoriteButton } from "./favorite-button"
import { StarRating } from "./star-rating"

export type Product = {
  id: number
  name: string
  price: string
  description: string
  image: string
  rating: number
  reviewCount: number
  manufacturer?: string
  packSize?: string
  composition?: string
}

export type Selection = Record<string, never>

type Props = { product: Product; onAddToCart?: (selection: Selection) => void }

export function ProductInfo({ product, onAddToCart }: Props) {
  const [favorite, setFavorite] = useState(false)

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/wishlist`, { credentials: "include" })
      .then((response) => response.ok ? response.json() : [])
      .then((saved: Array<{ id: number }>) => setFavorite(saved.some((item) => Number(item.id) === product.id)))
      .catch(() => setFavorite(false))
  }, [product.id])

  const toggleFavorite = () => {
    fetch(`${API_BASE_URL}/api/wishlist/${product.id}`, {
      method: favorite ? "DELETE" : "PUT",
      credentials: "include",
    })
      .then((response) => {
        if (response.ok) setFavorite((current) => !current)
      })
      .catch(() => undefined)
  }

  return (
    <div className="space-y-6 md:p-2">
      <h1 className="text-3xl font-bold">{product.name}</h1>
      <p className="text-primary text-3xl font-bold">{product.price}</p>
      <div className="space-y-2 text-sm">
        {product.manufacturer && <p><span className="font-semibold">Manufacturer:</span> {product.manufacturer}</p>}
        {product.packSize && <p><span className="font-semibold">Pack:</span> {product.packSize}</p>}
        {product.composition && <p><span className="font-semibold">Composition:</span> {product.composition}</p>}
      </div>
      <StarRating rating={product.rating} reviewCount={product.reviewCount} />
      <div className="flex items-center gap-3 pt-2">
        <Button
          size="lg"
          className="w-full max-w-sm"
          onClick={() => onAddToCart?.({})}
        >
          Add to Cart
        </Button>
        <FavoriteButton active={favorite} onToggle={toggleFavorite} />
      </div>
    </div>
  )
}
