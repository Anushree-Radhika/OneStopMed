"use client";

import { useState } from "react";
import DropdownWithFilterByPriority from "@/components/creative-tim/blocks/dropdown-with-filter-by-priority";
import CompactTrackParcel from "@/components/creative-tim/blocks/compact-track-parcel";
import { EmptyState } from "@/components/empty-cart/empty-state";

export default function OrdersPage() {
  const [selectedOrderView, setSelectedOrderView] = useState("Track Your Orders");
  const previousOrders: never[] = [];

  return (
    <main className="mx-auto w-full px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Orders</h1>
        <DropdownWithFilterByPriority
          defaultValue="Track Your Orders"
          options={[
            { label: "Track Your Orders" },
            { label: "Previous Orders" },
          ]}
          onChange={setSelectedOrderView}
        />
      </div>
      {selectedOrderView === "Track Your Orders" ? (
        <CompactTrackParcel />
      ) : (
        previousOrders.length === 0 ? (
          <div className="py-4">
            <EmptyState
              eyebrow="Orders"
              title="No Previous Orders"
              image="https://v3.material-tailwind.com/cart-illustration.png"
              actionLabel="Continue Shopping"
              href="/simple-product-list"
            />
          </div>
        ) : (
          <p className="text-muted-foreground">Previous orders</p>
        )
      )}
    </main>
  );
}
