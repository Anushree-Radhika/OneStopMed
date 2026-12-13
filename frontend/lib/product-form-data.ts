export const CATEGORIES = [
  { value: "outerwear", label: "Outerwear" },
  { value: "tops", label: "Tops" },
  { value: "bottoms", label: "Bottoms" },
  { value: "footwear", label: "Footwear" },
  { value: "accessories", label: "Accessories" },
]

export type ProductValues = {
  productName: string
  brand: string
  price: string
  category: string
  description: string
}

export const emptyProduct: ProductValues = {
  productName: "",
  brand: "",
  price: "",
  category: "",
  description: "",
}
