"use client"

import { useEffect, useState } from "react"
import { ShoppingCart } from "@/components/cart/shopping-cart"
import type { CartItem } from "@/lib/cart-data"
import { API_BASE_URL } from "@/lib/api"

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([])

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/cart`, { credentials: "include" })
      .then((response) => response.ok ? response.json() : [])
      .then((cart) => {
        setItems(
          (cart as Array<{ id: number; name: string; manufacturer: string; subCategory: string; price: number; imageUrl: string; quantity: number }>).map((item) => ({
            id: String(item.id),
            name: item.name,
            material: item.manufacturer || "Unknown manufacturer",
            size: item.subCategory || "Medicine",
            price: Number(item.price || 0),
            quantity: item.quantity,
            image: item.imageUrl || "",
          })),
        )
      })
  }, [])

  const updateQuantity = (id: string, quantity: number) => {
    setItems((list) => list.map((item) => item.id === id ? { ...item, quantity } : item))
    fetch(`${API_BASE_URL}/api/cart/${id}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    })
  }

  const removeItem = (id: string) => {
    setItems((list) => list.filter((item) => item.id !== id))
    fetch(`${API_BASE_URL}/api/cart/${id}`, { method: "DELETE", credentials: "include" })
  }

  return (
    <section className="mx-auto w-full px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <ShoppingCart
        key={items.map((item) => `${item.id}-${item.quantity}`).join("|")}
        initialItems={items}
        onQuantityChange={updateQuantity}
        onRemove={removeItem}
      />
    </section>
  )
}
