"use client"

import { ProductForm } from "@/components/product-form/product-form"

export default function EditItemPage() {
  return (
    <section className="grid min-h-screen place-items-start px-4 py-8 sm:place-items-center sm:px-6 sm:py-12 lg:px-8">
      <ProductForm
        onSave={(values) => alert(JSON.stringify(values, null, 2))}
        onRemove={() => confirm("Remove this item?")}
      />
    </section>
  )
}
