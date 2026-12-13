import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import type { getReviewStats } from "@/lib/review-stats"

import { StarRating } from "./star-rating"

type Props = ReturnType<typeof getReviewStats> & { onWriteReview?: () => void }

export function RatingSummary({ total, average, distribution, onWriteReview }: Props) {
  return (
    <Card>
      <CardContent className="space-y-6">
        <div>
          <p className="text-5xl font-bold">{average.toFixed(1)}</p>
          <StarRating rating={Math.round(average)} />
          <p className="text-muted-foreground mt-1 text-sm">
            Based on {total} {total === 1 ? "review" : "reviews"}
          </p>
        </div>

        <ul className="space-y-2">
          {distribution.map(({ stars, count, percent }) => (
            <li key={stars} className="flex items-center gap-3 text-sm">
              <span className="w-12 shrink-0">{stars} star</span>
              <Progress value={percent} aria-label={`${stars} star reviews`} />
              <span className="text-muted-foreground w-6 text-right">{count}</span>
            </li>
          ))}
        </ul>

        <Button className="w-full" onClick={onWriteReview}>
          Write a Review
        </Button>
      </CardContent>
    </Card>
  )
}
