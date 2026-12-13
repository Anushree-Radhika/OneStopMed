import type { Review } from "./review-data"

export function getReviewStats(reviews: Review[], max = 5) {
  const total = reviews.length
  const average = total ? reviews.reduce((sum, r) => sum + r.rating, 0) / total : 0

  // highest star first: 5, 4, 3, 2, 1
  const distribution = Array.from({ length: max }, (_, i) => {
    const stars = max - i
    const count = reviews.filter((r) => r.rating === stars).length
    return { stars, count, percent: total ? (count / total) * 100 : 0 }
  })

  return { total, average, distribution }
}
