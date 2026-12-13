"use client"

import type { Review } from "@/lib/review-data"
import { getReviewStats } from "@/lib/review-stats"

import { RatingSummary } from "./rating-summary"
import { ReviewItem } from "./review-item"

type Props = { reviews: Review[]; onWriteReview?: () => void }

export function ReviewOverview({ reviews, onWriteReview }: Props) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-8">
        <RatingSummary {...getReviewStats(reviews)} onWriteReview={onWriteReview} />
      </aside>
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <p className="text-muted-foreground">No reviews yet.</p>
        ) : (
          reviews.map((review) => <ReviewItem key={review.id} {...review} />)
        )}
      </div>
    </div>
  )
}
