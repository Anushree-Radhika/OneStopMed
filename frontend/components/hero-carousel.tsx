import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const slides = [
  {
    cta: "Get Started",
    description:
      "Copy a component into your project and make it yours in minutes.",
    title: "Build faster with ready-made components",
  },
  {
    cta: "Shop Now",
    description:
      "Upgrade before the end of the month and keep the price for a year.",
    title: "Summer sale: 30% off every plan",
  },
  {
    cta: "Learn More",
    description:
      "Share projects, review changes and ship together from one place.",
    title: "Introducing team workspaces",
  },
];

const HeroCarousel = () => (
  <div className="mx-auto w-full">
    <Carousel>
      <CarouselContent>
        {slides.map((slide) => (
          <CarouselItem key={slide.title}>
            <div className="relative h-[240px] w-full overflow-hidden bg-muted sm:h-[320px] lg:h-[440px] xl:h-[500px]">
              <div className="absolute inset-0 bg-linear-to-t from-foreground/60 to-transparent" />
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-background sm:p-8">
                <h2 className="mb-2 max-w-4xl font-bold text-xl sm:text-3xl lg:text-4xl">{slide.title}</h2>
                <p className="mb-4 max-w-md text-xs opacity-90 sm:mb-6 sm:text-sm">
                  {slide.description}
                </p>
                <Button variant="secondary">{slide.cta}</Button>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="start-4" />
      <CarouselNext className="end-4" />
    </Carousel>
  </div>
);

export default HeroCarousel;
