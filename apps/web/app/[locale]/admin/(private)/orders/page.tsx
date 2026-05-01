"use client";

import { Link } from "../../../../../lib/navigation";
import { useEffect, useMemo, useState } from "react";
import { adminFetch, adminFetchText } from "../../../../../lib/admin-api";
import type { Order, OrderStatus } from "../../../../../lib/admin-types";

type OrdersResponse = {
  items: Order[];
  page: number;
  pageSize: number;
  total: number;
};

const statusOptions: Array<{ value: "" | OrderStatus; label: string }> = [
  { value: "", label: "Every stage" },
  { value: "PENDING", label: "Fresh arrivals" },
  { value: "FULFILLING", label: "In the studio" },
  { value: "SHIPPED", label: "On the road" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELED", label: "Closed" },
  { value: "CONFIRMED", label: "Confirmed" }
];

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "Fresh arrivals",
  CONFIRMED: "Confirmed",
  FULFILLING: "In the studio",
  SHIPPED: "On the road",
  DELIVERED: "Delivered",
  CANCELED: "Closed"
};

const formatPrice = (amount: number, currency = "DZD") =>
  new Intl.NumberFormat("fr-DZ", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(amount);

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrdersResponse | null>(null);
  const [status, setStatus] = useState<"" | OrderStatus>("");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [wilaya, setWilaya] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (search) params.set("q", search);
    if (wilaya) params.set("wilaya", wilaya);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    params.set("page", String(page));
    return params.toString();
  }, [status, page, search, wilaya, from, to]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    adminFetch<OrdersResponse>(`admin/orders?${query}`)
      .then((data) => {
        if (cancelled) return;
        setOrders(data);
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setError(err.message);
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [query]);

  const totalPages = orders ? Math.ceil(orders.total / orders.pageSize) : 1;

  async function handleExport() {
    try {
      const csv = await adminFetchText("admin/orders/export.csv");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `flora-orders-${Date.now()}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <main className="space-y-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[0.6rem] font-semibold uppercase tracking-[0.55em] text-flora-deep/60">
            Orders flow
          </p>
          <h1 className="font-display text-3xl font-semibold text-flora-deep">
            Keep each order moving, Nada.
          </h1>
          <p className="text-sm text-flora-muted/70">
            Search, filter, and update deliveries without losing the thread.
          </p>
        </div>
        <button type="button" className="btn-secondary btn-ripple w-fit" onClick={handleExport}>
          Export CSV
        </button>
      </div>

      <div className="admin-panel space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {statusOptions.map((option) => (
              <button
                key={option.label}
                type="button"
                onClick={() => {
                  setStatus(option.value);
                  setPage(1);
                }}
                className={`rounded-full px-4 py-2 text-[0.6rem] font-semibold uppercase tracking-[0.35em] ${option.value === status
                    ? "bg-flora-deep text-flora-soft shadow-glow"
                    : "border border-flora-deep/10 text-flora-deep hover:bg-flora-deep/10"
                  }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="text-xs text-flora-muted/70">
            {orders ? `${orders.total} total orders` : "Loading totals..."}
          </div>
        </div>

        <div className="grid gap-3 lg:grid-cols-[1fr,1fr,1fr,1fr]">
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search name, phone, or order #"
            className="admin-surface text-sm outline-none"
          />
          <input
            value={wilaya}
            onChange={(event) => {
              setWilaya(event.target.value);
              setPage(1);
            }}
            placeholder="Wilaya"
            className="admin-surface text-sm outline-none"
          />
          <input
            type="date"
            value={from}
            onChange={(event) => {
              setFrom(event.target.value);
              setPage(1);
            }}
            className="admin-surface text-sm outline-none"
          />
          <input
            type="date"
            value={to}
            onChange={(event) => {
              setTo(event.target.value);
              setPage(1);
            }}
            className="admin-surface text-sm outline-none"
          />
        </div>

        {loading && (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="admin-surface h-24 animate-pulse rounded border border-flora-deep/5 bg-flora-deep/5" />
            ))}
          </div>
        )}
        {error && <p className="text-sm text-red-700">{error}</p>}

        {!loading && orders && orders.items.length === 0 && (
          <p className="text-sm text-flora-muted/70">No orders match this filter.</p>
        )}

        {!loading && orders && orders.items.length > 0 && (
          <div className="grid gap-3">
            {orders.items.map((order) => (
              <Link
                key={order.id}
                href={{
                  pathname: "/admin/orders/[id]",
                  params: { id: order.id },
                }}
                className="admin-surface flex flex-wrap items-center justify-between gap-4 text-sm transition hover:border-flora-deep/30"
              >
                <div>
                  <p className="text-[0.6rem] font-semibold uppercase tracking-[0.35em] text-flora-deep/60">
                    {order.orderNumber}
                  </p>
                  <p className="mt-1 font-semibold text-flora-deep">{order.customerName}</p>
                  <p className="text-xs text-flora-muted/70">{order.phone}</p>
                  <p className="text-xs text-flora-muted/70">
                    {order.wilaya}
                    {order.city ? `, ${order.city}` : ""}
                  </p>
                  {order.isSuspicious && (
                    <span className="mt-2 inline-flex rounded-full bg-red-100 px-2 py-1 text-[0.55rem] font-semibold uppercase tracking-[0.3em] text-red-600">
                      Flagged
                    </span>
                  )}
                </div>
                <div className="text-right text-xs text-flora-muted/70">
                  <p className="rounded-full bg-flora-deep/10 px-3 py-1 text-[0.55rem] font-semibold uppercase tracking-[0.35em] text-flora-deep">
                    {statusLabels[order.status]}
                  </p>
                  <p className="mt-2 text-sm text-flora-deep">
                    {formatPrice(order.totalCents, order.currency)}
                  </p>
                  <p className="mt-1">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {orders && totalPages > 1 && (
          <div className="flex items-center justify-between pt-4 text-sm text-flora-muted/70">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={page === 1}
            >
              Previous
            </button>
            <span>
              Page {orders.page} of {totalPages}
            </span>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={page >= totalPages}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
