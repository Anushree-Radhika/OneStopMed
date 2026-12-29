import { Card, CardContent } from "@/components/ui/card"
export type SimilarItem = { name: string; price: string; image: string; note: string }

function SimilarItemCard({ name, price, image, note }: SimilarItem) {
  return (
    <Card className="group overflow-hidden py-0 transition-shadow hover:shadow-lg">
      <CardContent className="p-0">
        <div className="bg-muted aspect-[4/5] overflow-hidden">
          <img
            src={image}
            alt={name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        <div className="space-y-2 p-4">
          <h3 className="font-semibold tracking-wide uppercase">{name}</h3>
          <p className="text-lg font-bold">{price}</p>
          <p className="text-muted-foreground text-sm">{note}</p>
        </div>
      </CardContent>
    </Card>
  )
}

export function SimilarItems({ items }: { items: SimilarItem[] }) {
  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold">Similar Items</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {items.map((item) => (
          <SimilarItemCard key={item.name} {...item} />
        ))}
      </div>
    </div>
  )
}
