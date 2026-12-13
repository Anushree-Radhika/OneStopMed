export type Promo = {
  id: string
  image: string
  eyebrow: string
  title: string
  cta: string
  href: string
}

const unsplash = (id: string, size: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&q=80&${size}`

export const promos: Promo[] = [
  { id: "new", image: unsplash("photo-1574015974293-817f0ebebb74", "w=973"),
    eyebrow: "New", title: "Urban Chick Collection", cta: "Read More", href: "#" },
  { id: "sales", image: unsplash("photo-1661327930345-9c6714b603b3", "w=400&h=400"),
    eyebrow: "Shop Sales", title: "Urban Chick Collection", cta: "Read More", href: "#" },
  { id: "half", image: unsplash("photo-1535220459927-c8428851fd45", "w=400&h=400"),
    eyebrow: "50% off", title: "Urban Chick Collection", cta: "Read More", href: "#" },
]

export const featuredPromo: Promo = {
  id: "formal",
  image: unsplash("photo-1559745482-57bfa9ca5a8a", "w=1481"),
  eyebrow: "Up to 70%",
  title: "Formal Elegance Series",
  cta: "Discover",
  href: "#",
}
