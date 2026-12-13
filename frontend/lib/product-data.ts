export type Color = { name: string; value: string }
export type InfoSection = { id: string; title: string; content: string[] }
export type SimilarItem = { name: string; price: string; image: string; note: string }

export type Product = {
  name: string
  price: string
  description: string
  image: string
  rating: number
  reviewCount: number
  sizes: string[]
  colors: Color[]
}

const unsplash = (id: string, size: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&q=80&${size}`

export const product: Product = {
  name: "Pink Blouse",
  price: "$1,490",
  description:
    "Whether you're closing deals or attending formal events, its breathable lining and natural stretch keep you comfortable and sharp from day to night.",
  image: unsplash("photo-1574015974293-817f0ebebb74", "w=973"),
  rating: 4,
  reviewCount: 100,
  sizes: ["XS", "S", "M", "L", "XL", "XXL"],
  colors: [
    { name: "Black", value: "#000000" },
    { name: "White", value: "#ffffff" },
    { name: "Grey", value: "#e5e7eb" },
  ],
}

export const infoSections: InfoSection[] = [
  {
    id: "description",
    title: "Description",
    content: [
      "Cut from a soft, breathable fabric with a relaxed fit that moves with you.",
      "Easy to pair with tailored trousers for work or denim for the weekend.",
    ],
  },
  {
    id: "delivery",
    title: "Delivery & Returns",
    content: [
      "Free standard delivery on orders over $100 (3-5 business days).",
      "Express shipping is available at checkout (1-2 business days).",
      "30-day returns for items in original condition with tags attached.",
    ],
  },
  {
    id: "contact",
    title: "Contact Us",
    content: ["Email: support@example.com", "Hours: Mon-Fri, 9AM-6PM EST"],
  },
]

export const similarItems: SimilarItem[] = [
  {
    name: "Black Bustier Top",
    price: "€49.95",
    image: unsplash("photo-1661327930345-9c6714b603b3", "w=400&h=400"),
    note: "Available in 5 sizes",
  },
  {
    name: "Black High-Waist Jeans",
    price: "€49.95",
    image: unsplash("photo-1578508637199-240a8f25eff6", "w=400&h=400"),
    note: "Available in 8 sizes",
  },
]
