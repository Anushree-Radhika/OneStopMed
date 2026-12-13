export type Product = {
  id: number
  name: string
  category: "Clothing" | "Shoes" | "Accessories"
  subCategory: string
  price: number
  colors: string[]
  inStock: boolean
  onSale: boolean
  image?: string // add your own image URL
}

export const COLORS: Record<string, string> = {
  Black: "#18181b",
  Navy: "#1e3a5f",
  Grey: "#9ca3af",
  Brown: "#8b5e3c",
  Olive: "#6b7040",
}

export const PRODUCTS: Product[] = [
  { id: 1, name: "Classic Blazer", category: "Clothing", subCategory: "Jackets", price: 1200, colors: ["Black", "Navy"], inStock: true, onSale: false },
  { id: 2, name: "Wool Overcoat", category: "Clothing", subCategory: "Jackets", price: 2300, colors: ["Grey", "Brown", "Black"], inStock: true, onSale: true },
  { id: 3, name: "Cotton Shirt", category: "Clothing", subCategory: "Shirts", price: 390, colors: ["Navy", "Olive"], inStock: false, onSale: false },
  { id: 4, name: "Leather Loafers", category: "Shoes", subCategory: "Formal", price: 850, colors: ["Brown", "Black"], inStock: true, onSale: true },
  { id: 5, name: "Canvas Sneakers", category: "Shoes", subCategory: "Casual", price: 450, colors: ["Grey", "Olive"], inStock: true, onSale: false },
  { id: 6, name: "Weekend Bag", category: "Accessories", subCategory: "Bags", price: 990, colors: ["Olive", "Brown"], inStock: true, onSale: false },
]
