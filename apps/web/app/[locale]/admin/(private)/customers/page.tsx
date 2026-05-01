"use client";

import { useEffect, useMemo, useState } from "react";
import { adminFetch } from "../../../../../lib/admin-api";
import type { CustomerSummary, OrderStatus } from "../../../../../lib/admin-types";

const formatPrice = (amount: number, currency = "DZD") =>
  new Intl.NumberFormat("fr-DZ", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(amount);

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "Fresh arrivals",
  CONFIRMED: "Confirmed",
  FULFILLING: "In the studio",
  SHIPPED: "On the road",
  DELIVERED: "Delivered",
  CANCELED: "Closed"
};

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [search, setSearch] = useState("");
  const [selectedPhone, setSelectedPhone] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      setLoading(true);
      setError(null);
      adminFetch<CustomerSummary[]>(`admin/customers?q=${encodeURIComponent(search)}`)
        .then((data) => {
          if (cancelled) return;
          setCustomers(data);
          const stillExists = selectedPhone
            ? data.some((item) => item.phone === selectedPhone)
            : false;
          if (!stillExists) {
            setSelectedPhone(data[0]?.phone ?? null);
          }
        })
        .catch((err: Error) => {
          if (cancelled) return;
          setError(err.message);
        })
        .finally(() => {
          if (cancelled) return;
          setLoading(false);
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, selectedPhone]);

  const selected = useMemo(
    () => customers.find((customer) => customer.phone === selectedPhone) ?? null,
    [customers, selectedPhone]
  );

  const phoneDigits = selected?.phone?.replace(/\D/g, "") ?? "";
  const whatsappLink = phoneDigits ? `https://wa.me/${phoneDigits}` : undefined;

  return (
    <main className="space-y-8">
      <div>
        <p className="text-[0.6rem] font-semibold uppercase tracking-[0.55em] text-flora-deep/60">
          Customers
        </p>
        <h1 className="font-display text-3xl font-semibold text-flora-deep">
          Keep your favorite clients close, Nada.
        </h1>
        <p className="text-sm text-flora-muted/70">
          Phone-based history helps you recognize returning customers.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr,1.1fr]">
        <div className="admin-panel space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-flora-deep">
              Customer list
            </h2>
            <span className="admin-chip">{customers.length} total</span>
          </div>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or phone"
            className="admin-surface w-full text-sm text-flora-muted outline-none"
          />
          {loading && <p className="text-sm text-flora-muted/70">Loading customers...</p>}
          {error && <p className="text-sm text-red-700">{error}</p>}
          {!loading && customers.length === 0 && (
            <p className="text-sm text-flora-muted/70">No customer history yet.</p>
          )}
          {!loading && customers.length > 0 && (
            <div className="grid gap-3">
              {customers.map((customer) => (
                <button
                  key={customer.phone}
                  type="button"
                  onClick={() => setSelectedPhone(customer.phone)}
                  className={`admin-surface w-full text-left transition ${
                    selectedPhone === customer.phone
                      ? "border-flora-deep bg-white"
                      : "border-flora-deep/10"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-flora-deep">{customer.name}</p>
                      <p className="text-xs text-flora-muted/70">{customer.phone}</p>
                    </div>
                    <span className="text-xs uppercase tracking-[0.35em] text-flora-muted/70">
                      {customer.totalOrders} orders
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-flora-muted/70">
                    Last order: {new Date(customer.lastOrderAt).toLocaleDateString()}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="admin-panel space-y-4">
          <h2 className="font-display text-2xl font-semibold text-flora-deep">
            Customer snapshot
          </h2>
          {selected ? (
            <div className="grid gap-3 text-sm text-flora-muted/80">
              <div className="flex items-center justify-between">
                <span>Name</span>
                <span className="font-semibold text-flora-deep">{selected.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Phone</span>
                <span className="font-semibold text-flora-deep">{selected.phone}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Total spent</span>
                <span className="font-semibold text-flora-deep">
                  {formatPrice(selected.totalSpentCents)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Last order</span>
                <span className="font-semibold text-flora-deep">
                  {selected.lastOrderNumber}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Last status</span>
                <span className="font-semibold text-flora-deep">
                  {statusLabels[selected.lastOrderStatus]}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Location</span>
                <span className="font-semibold text-flora-deep">
                  {selected.wilaya ?? "-"} {selected.city ? `(${selected.city})` : ""}
                </span>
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
                <a href={`tel:${selected.phone}`} className="admin-link btn-ripple">
                  Call
                </a>
              </div>
            </div>
          ) : (
            <p className="text-sm text-flora-muted/70">Select a customer to view details.</p>
          )}
        </div>
      </div>
    </main>
  );
}
