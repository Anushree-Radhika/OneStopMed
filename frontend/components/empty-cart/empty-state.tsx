import { Button } from "@/components/ui/button"

type Props = {
  eyebrow: string
  title: string
  image: string
  actionLabel: string
  href: string
}

export function EmptyState({ eyebrow, title, image, actionLabel, href }: Props) {
  return (
    <div className="text-center">
      <p className="text-primary font-semibold">{eyebrow}</p>
      <h2 className="mt-4 text-2xl font-bold">{title}</h2>
      <img src={image} alt="" className="mx-auto my-8 max-h-[30rem]" />
      <Button asChild>
        <a href={href}>{actionLabel}</a>
      </Button>
    </div>
  )
}
