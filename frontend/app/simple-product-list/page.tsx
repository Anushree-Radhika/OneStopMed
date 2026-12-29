"use client"

import { Suspense, useEffect, useState, type FormEvent } from "react"
import { useSearchParams } from "next/navigation"
import { Search } from "lucide-react"
import ProductListWithFilters from "@/components/product-list/product-list-with-filters"
import { API_BASE_URL } from "@/lib/api"

type Product = {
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

type MedicineApi = {
  id: number
  productName: string
  manufacturer: string | null
  type: string | null
  subCategory: string | null
  price: number | null
  imageUrl: string | null
  inStock: boolean
}

type MedicinePage = {
  content: MedicineApi[]
  totalPages: number
  totalElements: number
}

type FilterOptions = {
  manufacturers: string[]
  productNames: string[]
  subCategories: string[]
}

function SimpleProductListContent() {
  const searchParams = useSearchParams()
  const initialSearch = searchParams.get("search") ?? ""
  const [products, setProducts] = useState<Product[]>([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    manufacturers: [],
    productNames: [],
    subCategories: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState(initialSearch)
  const [submittedSearch, setSubmittedSearch] = useState(initialSearch)

  useEffect(() => {
    let active = true

    fetch(`${API_BASE_URL}/api/medicines/options`)
      .then((response) => {
        if (!response.ok) throw new Error(`Filter options failed (${response.status})`)
        return response.json() as Promise<FilterOptions>
      })
      .then((options) => {
        if (!active) return
        setFilterOptions({
          manufacturers: Array.isArray(options.manufacturers) ? options.manufacturers : [],
          productNames: Array.isArray(options.productNames) ? options.productNames : [],
          subCategories: Array.isArray(options.subCategories) ? options.subCategories : [],
        })
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load filter options")
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    setLoading(true)

    fetch(`${API_BASE_URL}/api/medicines?page=${page}&size=12&search=${encodeURIComponent(submittedSearch)}`)
      .then((response) => {
        if (!response.ok) throw new Error(`Inventory request failed (${response.status})`)
        return response.json() as Promise<MedicinePage>
      })
      .then((inventory) => {
        if (!active) return
        if (!Array.isArray(inventory.content)) {
          throw new Error("Inventory response did not contain a product list")
        }
        setProducts(
          inventory.content.map((medicine) => ({
            id: medicine.id,
            name: medicine.productName,
            category: medicine.type || "Medicine",
            manufacturer: medicine.manufacturer || "Unknown",
            subCategory: medicine.subCategory || "General",
            price: Number(medicine.price ?? 0),
            inStock: medicine.inStock,
            onSale: false,
            image: medicine.imageUrl || undefined,
          })),
        )
        setTotalPages(inventory.totalPages)
        setTotalElements(inventory.totalElements)
        setError(null)
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load inventory")
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, submittedSearch])

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPage(0)
    setSubmittedSearch(search.trim())
  }

  if (loading) {
    return <p className="py-20 text-center text-muted-foreground">Loading inventory...</p>
  }

  if (error) {
    return <p className="py-20 text-center text-destructive">{error}</p>
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8">
      <form onSubmit={submitSearch} className="mb-8 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search medicines..."
            className="w-full rounded-lg border bg-background py-3 pl-11 pr-3"
          />
        </div>
        <button type="submit" className="rounded-lg bg-primary px-5 font-semibold text-primary-foreground">Search</button>
      </form>
      <ProductListWithFilters
        products={products}
        filterOptions={filterOptions}
        page={page + 1}
        totalPages={totalPages}
        totalElements={totalElements}
        onPageChange={(nextPage) => setPage(nextPage - 1)}
      />
    </main>
  )
}

export default function SimpleProductListPage() {
  return (
    <Suspense fallback={<p className="py-20 text-center">Loading search...</p>}>
      <SimpleProductListContent />
    </Suspense>
  )
}
