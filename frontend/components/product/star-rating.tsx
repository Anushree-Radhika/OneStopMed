import { Star } from "lucide-react"

type Props = { rating: number; reviewCount: number; max?: number }

export function StarRating({ rating, reviewCount, max = 5 }: Props) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex" role="img" aria-label={`${rating} out of ${max} stars`}>
        {Array.from({ length: max }, (_, i) => (
          <Star
            key={i}
            className={`h-5 w-5 ${
              i < Math.round(rating)
                ? "fill-yellow-400 text-yellow-400"
                : "fill-gray-300 text-gray-300"
            }`}
          />
        ))}
      </div>
      <p className="text-sm font-semibold">{reviewCount} Reviews</p>
    </div>
  )
}
