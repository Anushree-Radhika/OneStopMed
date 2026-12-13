import { ReviewOverview } from "@/components/reviews/review-overview"
import { reviews } from "@/lib/review-data"

export default function ReviewStatsPage() {
  return (
    <section className="py-10 sm:py-12 lg:py-16">
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
        <h2 className="mb-8 text-3xl font-bold">Customer Reviews</h2>
        <ReviewOverview reviews={reviews} />
      </div>
    </section>
  )
}
