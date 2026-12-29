"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import type { Product } from "./product-card"
import { FilterSelect } from "./filter-select"
import { ProductCard } from "./product-card"
import PaginationBothEllipsis from "@/components/pagination-both-ellipsis"

const PAGE_SIZE = 12

const PRICE_RANGES: Record<string, [number, number]> = {
  "Any price": [0, Infinity],
  "Under Rs. 100": [0, 99.99],
  "Rs. 100 to Rs. 500": [100, 500],
  "Rs. 500 to Rs. 1,000": [500, 1000],
  "Over Rs. 1,000": [1000.01, Infinity],
}

const INITIAL = {
  manufacturer: "All",
  productName: "All",
  subCategory: "All",
  price: "Any price",
  inStock: false,
}

const unique = (values: string[], limit = 500) => {
  const choices = new Set<string>()

  for (const value of values) {
    if (value) choices.add(value)
  }

  return [
    "All",
    ...Array.from(choices)
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }))
      .slice(0, limit),
  ]
}

type Props = {
  products?: Product[]
  filterOptions?: {
    manufacturers: string[]
    productNames: string[]
    subCategories: string[]
  }
  page?: number
  totalPages?: number
  totalElements?: number
  onPageChange?: (page: number) => void
}

export default function ProductListWithFilters({
  products = [],
  filterOptions,
  page: serverPage,
  totalPages: serverTotalPages,
  totalElements,
  onPageChange,
}: Props) {
  const [filters, setFilters] = useState(INITIAL)
  const [page, setPage] = useState(1)
  const [manufacturerLetter, setManufacturerLetter] = useState("All")
  const manufacturers = Array.isArray(filterOptions?.manufacturers) ? filterOptions.manufacturers : []
  const sortedManufacturers = (manufacturers.length ? manufacturers : unique(products.map((p) => p.manufacturer)))
    .filter((option) => typeof option === "string" && option !== "All")
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }))
  const letterFilteredManufacturers = manufacturerLetter === "All"
    ? sortedManufacturers
    : sortedManufacturers.filter((name) => name.trim().toUpperCase().startsWith(manufacturerLetter))
  const productNames = Array.isArray(filterOptions?.productNames) ? filterOptions.productNames : []
  const subCategories = Array.isArray(filterOptions?.subCategories) ? filterOptions.subCategories : []
  const update = (patch: Partial<typeof INITIAL>) => setFilters((f) => ({ ...f, ...patch }))
  const updateFilters = (patch: Partial<typeof INITIAL>) => {
    update(patch)
    setPage(1)
  }

  const [min, max] = PRICE_RANGES[filters.price]

  const visible = products
    .filter(
      (p) =>
        (filters.manufacturer === "All" || p.manufacturer === filters.manufacturer) &&
        (filters.productName === "All" || p.name === filters.productName) &&
        (filters.subCategory === "All" || p.subCategory === filters.subCategory) &&
        p.price >= min &&
        p.price <= max,
    )

  const totalPages = serverTotalPages ?? Math.ceil(visible.length / PAGE_SIZE)
  const paginatedProducts = serverPage ? visible : visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const currentPage = serverPage ?? page
  const changePage = (nextPage: number) => {
    if (onPageChange) onPageChange(nextPage)
    else setPage(nextPage)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <section className="mx-auto w-full px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
      <header className="mb-8 text-left sm:mb-10 sm:text-center">
        <p className="text-sm font-medium text-muted-foreground">Medicine inventory</p>
        <h2 className="mt-1 text-3xl font-bold tracking-tight">Find a medicine</h2>
        <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
          Filter medicines by manufacturer, product name, sub-category and price.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <FilterSelect
          label="Manufacturer (A–Z)"
          value={manufacturerLetter}
          options={["All", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")]}
          onChange={(letter) => {
            setManufacturerLetter(letter)
            if (letter !== "All" && filters.manufacturer !== "All" && !filters.manufacturer.trim().toUpperCase().startsWith(letter)) {
              updateFilters({ manufacturer: "All" })
            }
          }}
        />
        <FilterSelect label="Manufacturer" value={filters.manufacturer} options={["All", ...letterFilteredManufacturers]}
          onChange={(manufacturer) => updateFilters({ manufacturer })} />
        <FilterSelect label="Product name" value={filters.productName} options={["All", ...(productNames.length ? productNames : unique(products.map((p) => p.name))).filter((option) => typeof option === "string" && option !== "All").sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }))]}
          onChange={(productName) => updateFilters({ productName })} />
        <FilterSelect label="Sub-category" value={filters.subCategory} options={["All", ...(subCategories.length ? subCategories : unique(products.map((p) => p.subCategory))).filter((option) => typeof option === "string" && option !== "All").sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }))]}
          onChange={(subCategory) => updateFilters({ subCategory })} />
        <FilterSelect label="Price" value={filters.price} options={Object.keys(PRICE_RANGES)}
          onChange={(price) => updateFilters({ price })} />
      </div>

      <div className="my-6 flex flex-wrap items-center gap-4 border-b pb-6 sm:gap-6">
        <span className="basis-full text-sm text-muted-foreground sm:basis-auto sm:ml-auto" aria-live="polite">
          {totalElements ?? visible.length} {(totalElements ?? visible.length) === 1 ? "product" : "products"}
        </span>
        <Button variant="ghost" size="sm" onClick={() => { setManufacturerLetter("All"); setFilters(INITIAL); setPage(1) }}>Clear filters</Button>
      </div>

      {visible.length ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {paginatedProducts.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      ) : (
        <p className="py-20 text-center text-muted-foreground">No products match these filters.</p>
      )}
      <PaginationBothEllipsis
        page={currentPage}
        totalPages={totalPages}
        onPageChange={changePage}
      />
    </section>
  )
}