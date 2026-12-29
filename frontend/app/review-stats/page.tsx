"use client"

import { useEffect, useState, type FormEvent } from "react"
import { ReviewOverview, type Review } from "@/components/reviews/review-overview"
import { API_BASE_URL } from "@/lib/api"

export default function ReviewStatsPage({ medicineId = 296225 }: { medicineId?: number }) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [showForm, setShowForm] = useState(false)
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState("")
  const [comment, setComment] = useState("")
  const [message, setMessage] = useState("")

  const loadReviews = () => {
    fetch(`${API_BASE_URL}/api/medicines/${medicineId}/reviews`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!data) return
        setReviews(data.items.map((review: {
          id: number
          rating: number
          title: string
          comment: string
          customerName: string
          createdAt: string
        }) => ({
          id: String(review.id),
          rating: review.rating,
          title: review.title,
          description: review.comment,
          author: review.customerName,
          date: review.createdAt.slice(0, 10),
        })))
      })
      .catch(() => setReviews([]))
  }

  useEffect(loadReviews, [medicineId])

  const submitReview = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage("")
    const response = await fetch(`${API_BASE_URL}/api/reviews`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ medicine_id: medicineId, rating, title, comment }),
    })
    if (!response.ok) {
      setMessage(response.status === 401 ? "Sign in to write a review." : "Unable to save review.")
      return
    }
    setTitle("")
    setComment("")
    setMessage("Review saved.")
    loadReviews()
  }

  return (
    <section className="py-10 sm:py-12 lg:py-16">
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
        <h2 className="mb-8 text-3xl font-bold">Customer Reviews</h2>
        <ReviewOverview reviews={reviews} onWriteReview={() => setShowForm((prev) => !prev)}>
          {showForm && (
            <form id="review-form" onSubmit={submitReview} className="space-y-3 rounded-lg border p-5">
              <h3 className="text-xl font-semibold">Write a review</h3>
              <label className="block">Rating
                <select value={rating} onChange={(event) => setRating(Number(event.target.value))} className="ml-2 rounded border p-1">
                  {[5,4,3,2,1].map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>
              <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Review title" className="w-full rounded border p-2" />
              <textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Your review" className="w-full rounded border p-2" />
              <div className="flex items-center gap-3">
                <button type="submit" className="rounded bg-primary px-4 py-2 text-white">Save review</button>
                <button type="button" onClick={() => setShowForm(false)} className="rounded border px-4 py-2">Cancel</button>
              </div>
              {message && <p className="text-sm">{message}</p>}
            </form>
          )}
        </ReviewOverview>
      </div>
    </section>
  )
}
