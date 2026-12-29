"use client"

import { useEffect, useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { API_BASE_URL } from "@/lib/api"
import { SelectField } from "./select-field"
import { TextField } from "./text-field"

export type ProductValues = {
  productName: string
  brand: string
  price: string
  category: string
  description: string
}

const emptyProduct: ProductValues = {
  productName: "",
  brand: "",
  price: "",
  category: "",
  description: "",
}

type Props = {
  initialValues?: ProductValues
  onSave: (values: ProductValues) => void
  onRemove?: () => void
}

export function ProductForm({ initialValues = emptyProduct, onSave, onRemove }: Props) {
  const [categories, setCategories] = useState<Array<{ value: string; label: string }>>([])

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/medicines/options`)
      .then((response) => response.ok ? response.json() : null)
      .then((options) => {
        if (!options) return
        setCategories(options.subCategories.map((category: string) => ({ value: category, label: category })))
      })
  }, [])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const get = (key: keyof ProductValues) => String(data.get(key) ?? "")
    onSave({
      productName: get("productName"),
      brand: get("brand"),
      price: get("price"),
      category: get("category"),
      description: get("description"),
    })
  }

  return (
    <Card className="mx-auto w-full max-w-3xl p-4 sm:p-6 lg:p-8">
      <div>
        <h3 className="text-2xl font-semibold">Edit Apparel Item</h3>
        <p className="text-muted-foreground mt-1 text-sm">
          Update product information, pricing, and categorization for your fashion inventory.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <TextField label="Product Name" name="productName" required
          placeholder="e.g. Slim Fit Denim Jacket" defaultValue={initialValues.productName} />
        <TextField label="Designer Brand" name="brand"
          placeholder="e.g. Acme Studio" defaultValue={initialValues.brand} />
        <TextField label="Retail Price ($)" name="price" type="number" min="0" step="0.01" required
          placeholder="e.g. 199" defaultValue={initialValues.price} />
        <SelectField label="Category" name="category" placeholder="Select a category"
          options={categories} defaultValue={initialValues.category} />
        <div className="space-y-2">
          <Label htmlFor="description">Product Details</Label>
          <Textarea id="description" name="description" rows={4}
            placeholder="Material, fit, washing instructions..."
            defaultValue={initialValues.description} />
        </div>
        <div className="flex gap-4">
          <Button type="submit" className="flex-1">Save Changes</Button>
          <Button type="button" variant="destructive" className="flex-1" onClick={onRemove}>
            Remove Item
          </Button>
        </div>
      </form>
    </Card>
  )
}
