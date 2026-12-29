"use client"

import { useEffect, useState } from "react"
import { PromoGrid } from "@/components/promo/promo-grid"
import type { Promo } from "@/components/promo/promo-card"
import { API_BASE_URL } from "@/lib/api"

export default function HCarousel() {
  const [promos, setPromos] = useState<Promo[]>([])

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/medicines/latest`)
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (!data) return
        const medicine = data
        setPromos([{
          id: String(medicine.id),
          image: medicine.imageUrl || "",
          eyebrow: medicine.type || "Medicine",
          title: medicine.productName,
          cta: "View medicine",
          href: `/product?id=${medicine.id}`,
        }])
      })
  }, [])

  return (
    <section className="py-16">
      <div className="container mx-auto space-y-6 px-4">
        <p className="mb-8 font-semibold">Latest Product</p>
        <PromoGrid promos={promos} />
      </div>
    </section>
  );
}