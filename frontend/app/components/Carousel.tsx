import { PromoCard } from "@/components/promo/promo-card"
import { PromoGrid } from "@/components/promo/promo-grid"
import { featuredPromo, promos } from "@/lib/promo-data"
export default function HCarousel() {
  return (
    <section className="py-16">
      <div className="container mx-auto space-y-6 px-4">
        <p className="mb-8 font-semibold">
          Gear Up and Enjoy Savings | Get up to 50% off on select items
        </p>
        <PromoGrid promos={promos} />
        <PromoCard {...featuredPromo} variant="banner" />
      </div>
    </section>
  );
}