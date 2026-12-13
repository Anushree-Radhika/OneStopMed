export type Review = {
  id: string
  rating: number
  title: string
  description: string
  author: string
  avatar?: string
  date: string // ISO format: YYYY-MM-DD
}

export const reviews: Review[] = [
  {
    id: "1",
    rating: 4,
    title: "This tool has made my workflow seamless",
    description:
      "Setup took only a few minutes and my daily tasks now sit in one place. I spend less time switching between apps and more time finishing work.",
    author: "Ryan Samuel",
    date: "2024-03-03",
  },
  {
    id: "2",
    rating: 5,
    title: "It's made my job so much easier",
    description:
      "The interface is clear and quick to learn. My team picked it up without any training, and handoffs are much smoother now.",
    author: "Emma Roberts",
    date: "2024-02-14",
  },
  {
    id: "3",
    rating: 3,
    title: "My go-to for staying organized",
    description:
      "It covers the essentials well. I would like more customisation options, but it does the job reliably.",
    author: "Bruce Mars",
    date: "2024-02-10",
  },
]
