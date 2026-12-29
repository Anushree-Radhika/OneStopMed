"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import SimpleProductList from "@/components/creative-tim/blocks/simple-product-list";

export default function MedicinePage() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = query.trim();
    if (value) router.push(`/simple-product-list?search=${encodeURIComponent(value)}`);
  };

  return (
    <section className="pb-10">
      <form
        onSubmit={submitSearch}
        className="mx-auto mt-8 flex w-[min(760px,calc(100%-2rem))] gap-2"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search medicines, manufacturers, or categories..."
            className="w-full rounded-lg border bg-background py-3 pl-11 pr-3 outline-none focus:ring-2 focus:ring-primary"
            aria-label="Search medicines"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-primary px-5 font-semibold text-primary-foreground"
        >
          Search
        </button>
      </form>
      <SimpleProductList />
    </section>
  );
}
