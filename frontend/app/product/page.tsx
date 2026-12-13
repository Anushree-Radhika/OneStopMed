import { InfoAccordion } from "@/components/product/info-accordion"
import { ProductInfo } from "@/components/product/product-info"
import { SimilarItems } from "@/components/product/similar-items"
import { infoSections, product, similarItems } from "@/lib/product-data"
import ReviewStatsPage from "@/app/review-stats/page"
export default function ProductPage() {
  return (
    <>
    <section className="w-full py-8 sm:py-12 lg:py-16">
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className="mb-10 grid grid-cols-1 items-start gap-6 md:grid-cols-2 md:gap-8 lg:mb-16 lg:gap-12">
          <div className="bg-muted/30 h-full max-h-[32rem] w-full overflow-hidden rounded-xl border">
            <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
          </div>
          <ProductInfo product={product} />
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <InfoAccordion sections={infoSections} />
          <SimilarItems items={similarItems} />
        </div>
      </div>
    </section>
    <ReviewStatsPage />
    </>
    
  )
}
