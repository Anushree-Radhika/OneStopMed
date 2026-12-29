import { PromoCard } from "./promo-card"
import type { Promo } from "./promo-card"

export function PromoGrid({ promos }: { promos: Promo[] }) {
  return (
    <div className="grid grid-cols-1 gap-6">
      {promos.map(({ id, ...promo }, index) => (
        <PromoCard key={id} {...promo} eager={index === 0} />
      ))}
    </div>
  )
}
