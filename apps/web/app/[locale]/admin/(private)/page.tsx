"use client";

import { Link } from "../../../../lib/navigation";
import { useEffect, useMemo, useState } from "react";
import { adminFetch } from "../../../../lib/admin-api";
import type { DashboardStats, OrderStatus } from "../../../../lib/admin-types";

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "Fresh arrivals",
  CONFIRMED: "Confirmed",
  FULFILLING: "In the studio",
  SHIPPED: "On the road",
  DELIVERED: "Delivered",
  CANCELED: "Closed"
};

const statusOrder: OrderStatus[] = [
  "PENDING",
  "FULFILLING",
  "SHIPPED",
  "DELIVERED",
  "CANCELED",
  "CONFIRMED"
];

const formatPrice = (amount: number, currency = "DZD") =>
  new Intl.NumberFormat("fr-DZ", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(amount);

const SkeletonVal = () => <div className="h-6 w-16 animate-pulse rounded bg-flora-deep/5" />;
const SkeletonBlock = () => (
  <div className="admin-surface flex items-center justify-between">
    <div className="space-y-2">
      <div className="h-3 w-20 animate-pulse rounded bg-flora-deep/5" />
      <div className="h-6 w-8 animate-pulse rounded bg-flora-deep/5" />
    </div>
    <div className="h-4 w-12 animate-pulse rounded bg-flora-deep/5" />
  </div>
);

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    adminFetch<DashboardStats>("admin/dashboard")
      .then((data) => {
        if (cancelled) return;
        setStats(data);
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
  }, []);

  const statusBlocks = useMemo(
    () =>
      statusOrder.map((status) => ({
        status,
        label: statusLabels[status],
        count: stats?.ordersByStatus?.[status] ?? 0
      })),
    [stats]
  );

  return (
    <main className="space-y-10">
      <section className="grid gap-6 lg:grid-cols-[1.15fr,0.85fr]">
        <div className="admin-panel space-y-5">
          <p className="text-[0.6rem] font-semibold uppercase tracking-[0.55em] text-flora-deep/60">
            Atelier board
          </p>
          <h1 className="font-display text-4xl font-semibold text-flora-deep">
            Welcome back, Nada.
          </h1>
          <p className="text-sm text-flora-muted">
            This is your studio map - orders, requests, and quick moves in one calm
            place.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/admin/products" className="btn-primary btn-ripple">
              Add bouquet
            </Link>
            <Link href="/admin/orders" className="admin-link btn-ripple">
              View new orders
            </Link>
            <Link href="/admin/custom-requests" className="admin-link btn-ripple">
              Custom requests
            </Link>
          </div>
          {error && <p className="text-sm text-red-700">{error}</p>}
        </div>

        <div className="space-y-4">
          <div className="admin-kpi">
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.4em] text-flora-deep/60">
              Orders today
            </p>
            <strong>{loading ? <SkeletonVal /> : stats?.ordersToday ?? 0}</strong>
            <p className="mt-1 text-xs text-flora-muted/90">
              Last 7 days: {loading ? "..." : stats?.ordersWeek ?? 0}
            </p>
          </div>
          <div className="admin-kpi">
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.4em] text-flora-deep/60">
              New requests
            </p>
            <strong>{loading ? <SkeletonVal /> : stats?.requestsToday ?? 0}</strong>
            <p className="mt-1 text-xs text-flora-muted/90">
              Last 7 days: {loading ? "..." : stats?.requestsWeek ?? 0}
            </p>
          </div>
          <div className="admin-kpi">
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.4em] text-flora-deep/60">
              Low stock alert
            </p>
            <strong>{loading ? <SkeletonVal /> : stats?.lowStock?.length ?? 0}</strong>
            <p className="mt-1 text-xs text-flora-muted/90">
              Keep these bouquets ready to refill.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.9fr,1.1fr]">
        <div className="admin-panel space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-flora-deep">
              Orders in motion
            </h2>
            <span className="admin-chip">Status pulse</span>
          </div>
          <div className="grid gap-3">
            {loading
              ? [1, 2, 3].map((i) => <SkeletonBlock key={i} />)
              : statusBlocks.map((block) => (
                <div
                  key={block.status}
                  className="admin-surface flex items-center justify-between text-sm"
                >
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-flora-deep/60">
                      {block.label}
                    </p>
                    <p className="mt-1 text-lg font-semibold text-flora-deep">
                      {block.count}
                    </p>
                  </div>
                  <span className="text-[0.6rem] uppercase tracking-[0.35em] text-flora-muted/90">
                    {block.status}
                  </span>
                </div>
              ))}
          </div>
        </div>

        <div className="admin-panel space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-flora-deep">
              Fresh arrivals
            </h2>
            <Link href="/admin/orders" className="admin-link btn-ripple">
              Open orders
            </Link>
          </div>
          {loading && (
            <div className="space-y-3">
              {[1, 2].map(i => (
                <div key={i} className="admin-surface h-16 animate-pulse rounded border border-flora-deep/5 bg-flora-deep/5" />
              ))}
            </div>
          )}
          {!loading && stats?.recentOrders?.length === 0 && (
            <p className="text-sm text-flora-muted/70">
              No new orders yet. The studio is quiet.
            </p>
          )}
          {stats?.recentOrders?.length ? (
            <div className="grid gap-3">
              {stats.recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={{
                    pathname: "/admin/orders/[id]",
                    params: { id: order.id },
                  }}
                  className="admin-surface flex flex-wrap items-center justify-between gap-3 text-sm transition hover:border-flora-deep/30"
                >
                  <div>
                    <p className="text-xs uppercase tracking-[0.32em] text-flora-deep/60">
                      {order.orderNumber}
                    </p>
                    <p className="mt-1 font-semibold text-flora-deep">
                      {order.customerName}
                    </p>
                  </div>
                  <div className="text-right text-xs text-flora-muted/70">
                    <p className="font-semibold text-flora-deep">
                      {formatPrice(order.totalCents, order.currency)}
                    </p>
                    <p>{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr,0.9fr]">
        <div className="admin-panel space-y-4">
          <h2 className="font-display text-2xl font-semibold text-flora-deep">
            Low stock sketches
          </h2>
          {loading && <div className="h-10 w-full animate-pulse rounded bg-flora-deep/5" />}
          {!loading && stats?.lowStock?.length === 0 && (
            <p className="text-sm text-flora-muted/70">Everything is well stocked.</p>
          )}
          {stats?.lowStock?.length ? (
            <div className="grid gap-3">
              {stats.lowStock.map((product) => (
                <Link
                  key={product.id}
                  href={{
                    pathname: "/admin/products/[id]",
                    params: { id: product.id },
                  }}
                  className="admin-surface flex items-center justify-between text-sm"
                >
                  <span className="font-semibold text-flora-deep">
                    {product.name?.en || product.name?.fr || product.name?.ar || product.slug}
                  </span>
                  <span className="text-xs uppercase tracking-[0.35em] text-flora-muted/90">
                    {product.stock} left
                  </span>
                </Link>
              ))}
            </div>
          ) : null}
        </div>

        <div className="admin-panel space-y-4">
          <h2 className="font-display text-2xl font-semibold text-flora-deep">
            Quick return
          </h2>
          <p className="text-sm text-flora-muted">
            Need to check the storefront? Pop back without leaving the studio.
          </p>
          <Link href="/" className="btn-secondary btn-ripple w-fit">
            View storefront
          </Link>
        </div>
      </section>
    </main>
  );
}
