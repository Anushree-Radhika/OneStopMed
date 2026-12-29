import Image from "next/image";
import Link from "next/link";
import allopathyImg from "@/lib/assets/allopathy.png";
import ayurvedaImg from "@/lib/assets/ayurveda.png";

const platforms = [
  {
    title: "Medicine",
    description: "Search medicines, compare products, and manage orders.",
    href: "/medicine",
    image: allopathyImg,
  },
  {
    title: "Blog",
    description: "Read health updates, pharmacy news, and helpful articles.",
    href: "/blog",
    image: ayurvedaImg,
  },
];

export default function HomeP() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Choose a platform
        </h1>
        <p className="mt-3 text-muted-foreground">
          Explore the medicine catalogue or read articles from our blog.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {platforms.map((platform) => (
          <Link
            href={platform.href}
            key={platform.title}
            className="group rounded-xl border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:border-primary/50 hover:shadow-md"
          >
            <Image
              src={platform.image}
              alt={platform.title}
              className="mb-5 h-48 w-full rounded-lg object-cover"
            />
            <h2 className="text-2xl font-semibold">{platform.title}</h2>
            <p className="mt-2 text-muted-foreground">{platform.description}</p>
            <span className="mt-5 inline-block font-semibold text-primary">
              Open {platform.title} →
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
