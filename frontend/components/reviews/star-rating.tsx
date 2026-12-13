import { Star } from "lucide-react"

export function StarRating({ rating, max = 5 }: { rating: number; max?: number }) {
  return (
    <div className="flex gap-1" role="img" aria-label={`${rating} out of ${max} stars`}>
      {Array.from({ length: max }, (_, i) => (
        <Star
          key={i}
          className={`h-5 w-5 ${
            i < rating ? "fill-yellow-500 text-yellow-500" : "fill-gray-300 text-gray-300"
          }`}
        />
      ))}
    </div>
  )
}
