"use client"

export type Review = {
  id: string
  rating: number
  title: string
  description: string
  author: string
  avatar?: string
  date: string
}

export function getReviewStats(reviews: Review[], max = 5) {
  const total = reviews.length
  const average = total ? reviews.reduce((sum, review) => sum + review.rating, 0) / total : 0
  const distribution = Array.from({ length: max }, (_, index) => {
    const stars = max - index
    const count = reviews.filter((review) => review.rating === stars).length
    return { stars, count, percent: total ? (count / total) * 100 : 0 }
  })
  return { total, average, distribution }
}

import { RatingSummary } from "./rating-summary"
import { ReviewItem } from "./review-item"

type Props = { reviews: Review[]; onWriteReview?: () => void; children?: React.ReactNode }

export function ReviewOverview({ reviews, onWriteReview, children }: Props) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-8">
        <RatingSummary {...getReviewStats(reviews)} onWriteReview={onWriteReview} />
      </aside>
      <div className="space-y-6">
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <p className="text-muted-foreground">No reviews yet.</p>
          ) : (
            reviews.map((review) => <ReviewItem key={review.id} {...review} />)
          )}
        </div>
        {children}
      </div>
    </div>
  )
}
