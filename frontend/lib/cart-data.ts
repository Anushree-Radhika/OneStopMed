export type CartItem = {
  id: string
  name: string
  material: string
  size: string
  price: number
  quantity: number
  image: string
}

export const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n)
