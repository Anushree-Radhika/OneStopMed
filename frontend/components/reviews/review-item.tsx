import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import type { Review } from "@/lib/review-data"

import { StarRating } from "./star-rating"

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso))

const initials = (name: string) =>
  name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()

export function ReviewItem({ author, avatar, date, rating, title, description }: Review) {
  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={avatar} alt="" />
            <AvatarFallback>{initials(author)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold">{author}</p>
            <time dateTime={date} className="text-muted-foreground text-sm">
              {formatDate(date)}
            </time>
          </div>
        </div>
        <StarRating rating={rating} />
        <h3 className="font-semibold">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  )
}
