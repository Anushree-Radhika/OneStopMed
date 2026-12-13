export type LineItem = {
  id: string
  title: string
  material: string
  size: string
  price: number
  quantity: number
  image: string
}

export const lineItems: LineItem[] = [
  { id: "classic", title: "Classic Suit", material: "Silk", size: "M", price: 1300, quantity: 1,
    image: "https://v3.material-tailwind.com/coat-1.png" },
  { id: "premium", title: "Premium Suit", material: "Linen", size: "M", price: 790, quantity: 1,
    image: "https://v3.material-tailwind.com/coat-2.png" },
]

export const SHIPPING = 0
export const TAX = 5

export const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n)
