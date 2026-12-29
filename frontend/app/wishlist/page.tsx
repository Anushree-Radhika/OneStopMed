"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-cart/empty-state";
import { Heart } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

type WishlistItem = {
  id: string;
  name: string;
  price: string;
  image: string;
};

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/wishlist`, { credentials: "include" })
      .then((response) => response.ok ? response.json() : [])
      .then((wishlist) => setItems(wishlist as WishlistItem[]));
  }, []);

  const removeItem = (id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
    fetch(`${API_BASE_URL}/api/wishlist/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
  };

  return (
    <main className="mx-auto w-full px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <h1 className="text-3xl font-bold">Wishlist</h1>
      {items.length === 0 ? (
        <div className="py-8">
          <EmptyState
            eyebrow="Wishlist"
            title="Your Wishlist is Empty"
            image="https://v3.material-tailwind.com/cart-illustration.png"
            actionLabel="Browse Products"
            href="/simple-product-list"
          />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <Card key={item.id} className="overflow-hidden py-0">
              <CardContent className="p-0">
                <div className="relative aspect-[4/5] bg-muted">
                  <Link href="/product" className="block h-full">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No image</div>
                    )}
                  </Link>
                  <button
                    type="button"
                    aria-label={`Remove ${item.name} from wishlist`}
                    onClick={() => removeItem(item.id)}
                    className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border bg-background shadow-sm"
                  >
                    <Heart className="h-5 w-5 fill-red-500 text-red-500" />
                  </button>
                </div>
                <div className="space-y-2 p-4">
                  <h2 className="font-semibold">{item.name}</h2>
                  <p className="text-lg font-bold">{item.price}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
