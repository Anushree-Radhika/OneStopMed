"use client";

import { useEffect, useState } from "react";
import DropdownWithFilterByPriority from "@/components/creative-tim/blocks/dropdown-with-filter-by-priority";
import CompactTrackParcel, { type TrackOrder } from "@/components/creative-tim/blocks/compact-track-parcel";
import { EmptyState } from "@/components/empty-cart/empty-state";
import { API_BASE_URL } from "@/lib/api";

export default function OrdersPage() {
  const [selectedOrderView, setSelectedOrderView] = useState("Track Your Orders");
  const [orders, setOrders] = useState<TrackOrder[]>([]);
  const [justCancelledIds, setJustCancelledIds] = useState<number[]>([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/orders`, { credentials: "include" })
      .then((response) => response.ok ? response.json() : [])
      .then((data) => setOrders(data));
  }, []);

  const cancelOrder = async (orderId: number) => {
    const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}/cancel`, {
      method: "POST",
      credentials: "include",
    });
    if (!response.ok) return;
    setJustCancelledIds((ids) => (ids.includes(orderId) ? ids : [...ids, orderId]));
    setOrders((list) =>
      list.map((order) => (order.id === orderId ? { ...order, status: "Cancelled" } : order)),
    );
  };

  const trackedOrders = orders.filter((order) => {
    const s = order.status.trim().toLowerCase();
    return (s !== "cancelled" && s !== "canceled") || justCancelledIds.includes(order.id);
  });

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
        trackedOrders.length === 0 ? (
          <div className="py-4">
            <EmptyState
              eyebrow="Orders"
              title="No Orders to Track"
              image="https://v3.material-tailwind.com/cart-illustration.png"
              actionLabel="Continue Shopping"
              href="/simple-product-list"
            />
          </div>
        ) : (
          <div className="space-y-6">
            {trackedOrders.map((order) => (
              <CompactTrackParcel key={order.id} order={order} onCancelOrder={cancelOrder} />
            ))}
          </div>
        )
      ) : (
        orders.length === 0 ? (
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
          <div className="grid gap-4">
            {orders.map((order) => {
              const total = (order.items || []).reduce((sum, item) => sum + Number(item.unitPrice || 0) * Number(item.quantity || 0), 0);
              return (
                <div key={order.id} className="rounded-lg border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">Order #{order.id}</p>
                    <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium capitalize">
                      {order.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Placed on {new Date(order.createdAt).toLocaleDateString()} · Total ₹{total.toFixed(2)}
                  </p>
                  {order.items?.length > 0 && (
                    <ul className="mt-3 space-y-1 border-t pt-3 text-sm">
                      {order.items.map((item, idx) => (
                        <li key={`${order.id}-${item.medicineId}-${idx}`} className="flex justify-between gap-4">
                          <span>{item.name} × {item.quantity}</span>
                          <span className="text-muted-foreground">₹{(Number(item.unitPrice || 0) * Number(item.quantity || 0)).toFixed(2)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )
      )}
    </main>
  );
}
