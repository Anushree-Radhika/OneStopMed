"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { COLORS, PRODUCTS, type Product } from "../../lib/data"
import { FilterSelect } from "./filter-select"
import { ProductCard } from "./product-card"
import PaginationBothEllipsis from "@/components/pagination-both-ellipsis"

const PAGE_SIZE = 12

const PRICE_RANGES: Record<string, [number, number]> = {
  "Any price": [0, Infinity],
  "Under $500": [0, 499],
  "$500 to $1,000": [500, 1000],
  "Over $1,000": [1001, Infinity],
}

const SORTS: Record<string, (a: Product, b: Product) => number> = {
  Featured: (a, b) => a.id - b.id,
  "Price: low to high": (a, b) => a.price - b.price,
  "Price: high to low": (a, b) => b.price - a.price,
}

const INITIAL = {
  category: "All",
  subCategory: "All",
  color: "All",
  price: "Any price",
  sort: "Featured",
  inStock: false,
  onSale: false,
}

const unique = (values: string[]) => ["All", ...new Set(values)]

export default function ProductListWithFilters({ products = PRODUCTS }: { products?: Product[] }) {
  const [filters, setFilters] = useState(INITIAL)
  const [page, setPage] = useState(1)
  const update = (patch: Partial<typeof INITIAL>) => setFilters((f) => ({ ...f, ...patch }))
  const updateFilters = (patch: Partial<typeof INITIAL>) => {
    update(patch)
    setPage(1)
  }

  const inCategory = products.filter((p) => filters.category === "All" || p.category === filters.category)
  const [min, max] = PRICE_RANGES[filters.price]

  const visible = inCategory
    .filter(
      (p) =>
        (filters.subCategory === "All" || p.subCategory === filters.subCategory) &&
        (filters.color === "All" || p.colors.includes(filters.color)) &&
        p.price >= min &&
        p.price <= max &&
        (!filters.inStock || p.inStock) &&
        (!filters.onSale || p.onSale),
    )
    .sort(SORTS[filters.sort])

  const totalPages = Math.ceil(visible.length / PAGE_SIZE)
  const paginatedProducts = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const changePage = (nextPage: number) => {
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <section className="mx-auto w-full px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
      <header className="mb-8 text-left sm:mb-10 sm:text-center">
        <p className="text-sm font-medium text-muted-foreground">Shop the collection</p>
        <h2 className="mt-1 text-3xl font-bold tracking-tight">Find your next favourite</h2>
        <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
          Narrow things down by category, colour and price.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <FilterSelect label="Category" value={filters.category} options={unique(products.map((p) => p.category))}
          onChange={(category) => updateFilters({ category, subCategory: "All" })} />
        <FilterSelect label="Sub-category" value={filters.subCategory} options={unique(inCategory.map((p) => p.subCategory))}
          onChange={(subCategory) => updateFilters({ subCategory })} />
        <FilterSelect label="Colour" value={filters.color} options={["All", ...Object.keys(COLORS)]}
          onChange={(color) => updateFilters({ color })} />
        <FilterSelect label="Price" value={filters.price} options={Object.keys(PRICE_RANGES)}
          onChange={(price) => updateFilters({ price })} />
        <FilterSelect label="Sort by" value={filters.sort} options={Object.keys(SORTS)}
          onChange={(sort) => updateFilters({ sort })} />
      </div>

      <div className="my-6 flex flex-wrap items-center gap-4 border-b pb-6 sm:gap-6">
        {([["inStock", "In stock only"], ["onSale", "On sale"]] as const).map(([key, label]) => (
          <div key={key} className="flex items-center gap-2">
            <Checkbox id={key} checked={filters[key]} onCheckedChange={(v) => updateFilters({ [key]: v === true })} />
            <Label htmlFor={key}>{label}</Label>
          </div>
        ))}
        <span className="basis-full text-sm text-muted-foreground sm:basis-auto sm:ml-auto" aria-live="polite">
          {visible.length} {visible.length === 1 ? "product" : "products"}
        </span>
        <Button variant="ghost" size="sm" onClick={() => { setFilters(INITIAL); setPage(1) }}>Clear filters</Button>
      </div>

      {visible.length ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {paginatedProducts.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      ) : (
        <p className="py-20 text-center text-muted-foreground">No products match these filters.</p>
      )}
      <PaginationBothEllipsis
        page={page}
        totalPages={totalPages}
        onPageChange={changePage}
      />
    </section>
  )
}
