"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Image from "next/image"
import { InfoAccordion, type InfoSection } from "@/components/product/info-accordion"
import { ProductInfo } from "@/components/product/product-info"
import { SimilarItems } from "@/components/product/similar-items"
import ReviewStatsPage from "@/app/review-stats/page"
import { API_BASE_URL } from "@/lib/api"

function ProductContent() {
  const searchParams = useSearchParams()
  const medicineId = Number(searchParams.get("id") || 296225)
  const [medicine, setMedicine] = useState<{
    id: number
    productName: string
    composition: string | null
    manufacturer: string | null
    packSize: string | null
    subCategory: string | null
    price: number
    description: string
    imageUrl: string
  } | null>(null)

  useEffect(() => {
    if (!Number.isFinite(medicineId) || medicineId <= 0) return
    let active = true
    fetch(`${API_BASE_URL}/api/medicines/${medicineId}`)
      .then((response) => {
        if (!response.ok) throw new Error(`Medicine request failed (${response.status})`)
        return response.json()
      })
      .then((data) => {
        if (active) setMedicine(data)
      })
      .catch(() => {
        if (active) setMedicine(null)
      })
    return () => {
      active = false
    }
  }, [medicineId])

  if (!medicine) return <p className="py-20 text-center text-muted-foreground">Loading medicine details...</p>

  const parseMedicineDescription = (value: string) => {
    try {
      const parsed = JSON.parse(value)
      return parsed && typeof parsed === "object" ? parsed : null
    } catch {
      return null
    }
  }

  const medicineDescription = parseMedicineDescription(medicine.description || "")
  const toTextItems = (value: unknown): string[] => {
    if (Array.isArray(value)) return value.map((item) => typeof item === "object" ? JSON.stringify(item) : String(item))
    if (typeof value === "string") return [value]
    return []
  }

  const product = {
    id: medicine.id,
    name: medicine.productName,
    price: `₹${Number(medicine.price || 0).toFixed(2)}`,
    image: medicine.imageUrl || "",
    rating: 0,
    reviewCount: 0,
    manufacturer: medicine.manufacturer || undefined,
    packSize: medicine.packSize || undefined,
    composition: medicine.composition || undefined,
  }

  const infoSections: InfoSection[] = [
    { id: "overview", title: "Overview", content: toTextItems(medicineDescription?.overview).length ? toTextItems(medicineDescription.overview) : ["No overview available."] },
    { id: "side-effects", title: "Side Effects", content: toTextItems(medicineDescription?.side_effects).length ? toTextItems(medicineDescription.side_effects) : ["No side effects listed."] },
    { id: "category", title: "Category", content: [medicine.subCategory || "Not specified"] },
    { id: "delivery", title: "Delivery & Returns", content: ["Delivery and return options are shown at checkout."] },
  ]

  return (
    <>
      <section className="w-full py-8 sm:py-12 lg:py-16">
        <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
          <div className="mb-10 grid grid-cols-1 items-start gap-6 md:grid-cols-2 md:gap-8 lg:mb-16 lg:gap-12">
            <div className="bg-muted/30 h-full max-h-[32rem] w-full overflow-hidden rounded-xl border">
              {product.image ? (
                <Image
                  src={product.image}
                  alt={product.name}
                  width={640}
                  height={512}
                  unoptimized
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full min-h-80 items-center justify-center text-sm text-muted-foreground">
                  Image unavailable
                </div>
              )}
            </div>
            <ProductInfo
              product={product}
              onAddToCart={() => {
                fetch(`${API_BASE_URL}/api/cart/${medicine.id}`, {
                  method: "PUT",
                  credentials: "include",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ quantity: 1 }),
                })
              }}
            />
          </div>
          <InfoAccordion sections={infoSections} />
        </div>
      </section>
      <ReviewStatsPage medicineId={medicineId} />
    </>
  )
}

export default function ProductPage() {
  return (
    <Suspense fallback={<p className="py-20 text-center text-muted-foreground">Loading medicine...</p>}>
      <ProductContent />
    </Suspense>
  )
}
