export type LineItem = {
  id: string
  title: string
  material: string
  size: string
  price: number
  quantity: number
  image: string
}

export const SHIPPING = 0
export const TAX = 5

export const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n)
