import { Heart } from "lucide-react"

import { Button } from "@/components/ui/button"

type Props = { active: boolean; onToggle: () => void }

export function FavoriteButton({ active, onToggle }: Props) {
  return (
    <Button
      variant="outline"
      size="icon"
      aria-label="Add to favorites"
      aria-pressed={active}
      onClick={onToggle}
      className={`h-11 w-11 ${active ? "text-red-500" : "text-muted-foreground"}`}
    >
      <Heart className={`h-5 w-5 ${active ? "fill-current" : ""}`} />
    </Button>
  )
}
