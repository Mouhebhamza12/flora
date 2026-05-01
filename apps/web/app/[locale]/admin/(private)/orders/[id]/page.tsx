"use client";

import { Link } from "../../../../../../lib/navigation";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { adminFetch } from "../../../../../../lib/admin-api";
import type { Order, OrderStatus } from "../../../../../../lib/admin-types";

const statusOptions: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "FULFILLING",
  "SHIPPED",
  "DELIVERED",
  "CANCELED"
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

export default function AdminOrderDetailPage() {
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const [order, setOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState<OrderStatus>("PENDING");
  const [adminNotes, setAdminNotes] = useState("");
  const [tracking, setTracking] = useState("");
  const [isSuspicious, setIsSuspicious] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    adminFetch<Order>(`admin/orders/${id}`)
      .then((data) => {
        if (cancelled) return;
        setOrder(data);
        setStatus(data.status);
        setAdminNotes(data.adminNotes ?? "");
        setTracking(data.zrTrackingRef ?? "");
        setIsSuspicious(Boolean(data.isSuspicious));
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
  }, [id]);

  async function handleSave() {
    if (!id) return;
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const payload: Record<string, string | OrderStatus | boolean> = {};
      if (status) payload.status = status;
      payload.adminNotes = adminNotes;
      payload.zrTrackingRef = tracking;
      payload.isSuspicious = isSuspicious;

      const updated = await adminFetch<Order>(`admin/orders/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload)
      });
      setOrder(updated);
      setMessage("Order updated.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="text-sm text-flora-muted/70">Loading order details...</main>
    );
  }

  if (error) {
    return (
      <main className="space-y-4">
        <p className="text-sm text-red-700">{error}</p>
        <Link href="/admin/orders" className="btn-secondary w-fit">
          Back to orders
        </Link>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="space-y-4">
        <p className="text-sm text-flora-muted/70">Order not found.</p>
        <Link href="/admin/orders" className="btn-secondary w-fit">
          Back to orders
        </Link>
      </main>
    );
  }

  const phoneDigits = order.phone.replace(/\D/g, "");
  const whatsappLink = phoneDigits ? `https://wa.me/${phoneDigits}` : undefined;

  return (
    <main className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[0.6rem] font-semibold uppercase tracking-[0.55em] text-flora-deep/60">
            Order {order.orderNumber}
          </p>
          <h1 className="font-display text-3xl font-semibold text-flora-deep">
            {order.customerName}
          </h1>
          <p className="text-sm text-flora-muted/70">{order.phone}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {whatsappLink && (
            <a
              href={whatsappLink}
              className="admin-link btn-ripple"
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp
            </a>
          )}
          <a href={`tel:${order.phone}`} className="admin-link btn-ripple">
            Call
          </a>
          <Link href="/admin/orders" className="btn-ghost w-fit">
            Back to orders
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr,0.8fr]">
        <div className="admin-panel space-y-4">
          <h2 className="font-display text-2xl font-semibold text-flora-deep">
            Order summary
          </h2>
          <div className="grid gap-3 text-sm text-flora-muted/80">
            <div className="flex items-center justify-between">
              <span>Status</span>
              <span className="font-semibold text-flora-deep">
                {statusLabels[order.status]}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Delivery type</span>
              <span className="font-semibold text-flora-deep">{order.deliveryType}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Wilaya</span>
              <span className="font-semibold text-flora-deep">{order.wilaya}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>City</span>
              <span className="font-semibold text-flora-deep">{order.city ?? "-"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Address</span>
              <span className="font-semibold text-flora-deep">
                {order.address ?? order.bureauName ?? "-"}
              </span>
            </div>
          </div>

          <div className="mt-4 border-t border-flora-deep/10 pt-4">
            <div className="flex items-center justify-between text-sm text-flora-muted/80">
              <span>Subtotal</span>
              <span className="font-semibold text-flora-deep">
                {formatPrice(order.subtotalCents, order.currency)}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm text-flora-muted/80">
              <span>Shipping</span>
              <span className="font-semibold text-flora-deep">
                {formatPrice(order.shippingFeeCents, order.currency)}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm text-flora-muted/80">
              <span>Total</span>
              <span className="font-semibold text-flora-deep">
                {formatPrice(order.totalCents, order.currency)}
              </span>
            </div>
          </div>

          <div className="mt-4 grid gap-3 text-sm text-flora-muted/70">
            <div>
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.35em] text-flora-deep/70">
                Items
              </p>
              <div className="mt-3 grid gap-2">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="admin-surface flex items-center justify-between"
                  >
                    <div>
                      <p className="font-semibold text-flora-deep">{item.productName}</p>
                      <p className="text-xs text-flora-muted/70">
                        {item.quantity} x {formatPrice(item.unitPrice, order.currency)}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-flora-deep">
                      {formatPrice(item.unitPrice * item.quantity, order.currency)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <div className="admin-surface text-sm text-flora-muted/80">
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.35em] text-flora-deep/70">
                Customer note
              </p>
              <p className="mt-2 text-sm text-flora-muted/80">
                {order.note ?? "No customer note."}
              </p>
            </div>
          </div>
        </div>

        <div className="admin-panel space-y-4">
          <h2 className="font-display text-2xl font-semibold text-flora-deep">
            Update flow
          </h2>
          <div className="grid gap-3 text-sm text-flora-muted/80">
            <label className="text-[0.6rem] font-semibold uppercase tracking-[0.35em] text-flora-deep/70">
              Status
            </label>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as OrderStatus)}
              className="admin-surface text-sm outline-none"
            >
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {statusLabels[option]}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-3 text-sm text-flora-muted/80">
            <label className="text-[0.6rem] font-semibold uppercase tracking-[0.35em] text-flora-deep/70">
              Tracking reference
            </label>
            <input
              value={tracking}
              onChange={(event) => setTracking(event.target.value)}
              className="admin-surface text-sm outline-none"
              placeholder="ZR tracking ref"
            />
          </div>

          <div className="grid gap-3 text-sm text-flora-muted/80">
            <label className="text-[0.6rem] font-semibold uppercase tracking-[0.35em] text-flora-deep/70">
              Admin notes
            </label>
            <textarea
              value={adminNotes}
              onChange={(event) => setAdminNotes(event.target.value)}
              className="min-h-[120px] rounded-[22px_12px_18px_14px] border border-flora-deep/10 bg-white/80 px-4 py-3 text-sm text-flora-muted outline-none focus:border-flora-deep/30"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-flora-muted/80">
            <input
              type="checkbox"
              checked={isSuspicious}
              onChange={(event) => setIsSuspicious(event.target.checked)}
            />
            Flag this order for review
          </label>

          <button
            type="button"
            className="btn-primary w-full"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
          {message && <p className="text-sm text-flora-muted/70">{message}</p>}
          {error && <p className="text-sm text-red-700">{error}</p>}
        </div>
      </div>
    </main>
  );
}



