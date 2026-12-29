import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import Image from "next/image"
import type { StaticImageData } from "next/image"

export type Promo = {
  id: string
  image: string | StaticImageData
  eyebrow: string
  title: string
  cta: string
  href: string
}

type Props = Omit<Promo, "id"> & {
  variant?: "tile" | "banner"
  eager?: boolean
}

export function PromoCard({ image, eyebrow, title, cta, href, variant = "tile", eager = false }: Props) {
  const banner = variant === "banner"

  return (
    <Card className="group relative h-96 overflow-hidden border-0 p-0 shadow-lg transition-all hover:shadow-xl">
      <Image
        src={image}
        alt=""
        fill
        loading={eager ? "eager" : "lazy"}
        sizes={banner ? "100vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"}
        unoptimized={typeof image === "string"}
        className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
      <div
        className={
          banner
            ? "absolute inset-0 flex flex-col items-center justify-center p-8 text-center text-white"
            : "absolute inset-x-0 bottom-0 p-6 text-white"
        }
      >
        <p className={`font-semibold tracking-wider uppercase ${banner ? "mb-3 text-lg" : "mb-2 text-sm"}`}>
          {eyebrow}
        </p>
        <h3 className={`font-bold ${banner ? "mb-6 text-3xl md:text-4xl" : "mb-4 text-2xl"}`}>
          {title}
        </h3>
        <Button asChild variant="link" size={banner ? "lg" : "default"} className="p-0 text-white">
          <a href={href}>{cta}</a>
        </Button>
      </div>
    </Card>
  )
}
