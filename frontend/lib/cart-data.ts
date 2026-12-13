export type CartItem = {
  id: string
  name: string
  material: string
  size: string
  price: number
  quantity: number
  image: string
}

export const initialItems: CartItem[] = [
  { id: "wool", name: "Wool Suit", material: "Silk", size: "XS", price: 1300, quantity: 1,
    image: "https://v3.material-tailwind.com/coat-2.png" },
  { id: "premium", name: "Premium Suit", material: "Linen", size: "M", price: 700, quantity: 1,
    image: "https://v3.material-tailwind.com/coat-1.png" },
]

export const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n)
