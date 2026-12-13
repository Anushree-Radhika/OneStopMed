import type { Promo } from "@/lib/promo-data"

import { PromoCard } from "./promo-card"

export function PromoGrid({ promos }: { promos: Promo[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {promos.map(({ id, ...promo }) => (
        <PromoCard key={id} {...promo} />
      ))}
    </div>
  )
}
