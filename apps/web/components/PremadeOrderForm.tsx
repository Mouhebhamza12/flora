"use client";

import { useMemo, useRef, useState } from "react";
import { Link } from "../lib/navigation";
import { apiGet } from "../lib/api";
import { WILAYAS } from "../lib/wilayas";

type PremadeProduct = {
  id: string;
  slug: string;
  name: string;
  priceCents: number;
  currency?: string | null;
};

type Status = "idle" | "submitting" | "success" | "error";

const formatPrice = (amount: number, currency = "DZD") =>
  new Intl.NumberFormat("fr-DZ", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(amount);

export default function PremadeOrderForm({ product }: { product: PremadeProduct }) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [selectedWilaya, setSelectedWilaya] = useState("");
  const formStartedAt = useRef(Date.now());

  const productLabel = useMemo(
    () => `${product.name} • ${formatPrice(product.priceCents, product.currency ?? "DZD")}`,
    [product.currency, product.name, product.priceCents]
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setMessage(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const honeypot = formData.get("honeypot");

    const payload = {
      fullName: String(formData.get("fullName") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      address: String(formData.get("address") ?? ""),
      wilaya: String(formData.get("wilaya") ?? ""),
      note: formData.get("note") ? String(formData.get("note")) : undefined,
      items: [{ productId: product.id, quantity: 1 }],
      formStartedAt: formStartedAt.current,
      honeypot: honeypot ? String(honeypot) : undefined
    };

    try {
      const data = await apiGet<{ orderNumber?: string }>("orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      setStatus("success");
      setMessage(
        data.orderNumber
          ? `Request sent. Your reference is ${data.orderNumber}.`
          : "Request sent. We will contact you soon."
      );
      form.reset();
      setSelectedWilaya("");
      formStartedAt.current = Date.now();
    } catch {
      setStatus("error");
      setMessage("Unable to send your request. Please try again.");
    }
  }

  return (
    <div className="card">
      <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/70">
        Request this bouquet
      </p>
      <h2 className="mt-4 font-display text-3xl font-semibold text-flora-deep">
        {product.name}
      </h2>
      <p className="mt-2 text-sm text-flora-muted/75">{productLabel}</p>
      <p className="mt-4 text-sm text-flora-muted/75">
        Submit your details and we’ll contact you to confirm availability, delivery time, and final
        details.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-4">
        <input
          type="text"
          name="honeypot"
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
        />

        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label className="text-xs font-semibold uppercase tracking-[0.35em] text-flora-muted/70">
              Full name
            </label>
            <input
              name="fullName"
              required
              className="mt-3 w-full rounded-2xl border border-flora-deep/10 bg-white/80 px-4 py-3 text-sm text-flora-muted outline-none focus:border-flora-deep/30"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-[0.35em] text-flora-muted/70">
              Phone
            </label>
            <input
              name="phone"
              required
              inputMode="tel"
              className="mt-3 w-full rounded-2xl border border-flora-deep/10 bg-white/80 px-4 py-3 text-sm text-flora-muted outline-none focus:border-flora-deep/30"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-[0.35em] text-flora-muted/70">
            Wilaya
          </label>
          <select
            name="wilaya"
            required
            value={selectedWilaya}
            onChange={(event) => setSelectedWilaya(event.target.value)}
            className="mt-3 w-full rounded-2xl border border-flora-deep/10 bg-white/80 px-4 py-3 text-sm text-flora-muted outline-none focus:border-flora-deep/30"
          >
            <option value="" disabled>
              Select wilaya
            </option>
            {WILAYAS.map((wilaya) => (
              <option key={wilaya} value={wilaya}>
                {wilaya}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-[0.35em] text-flora-muted/70">
            Address
          </label>
          <input
            name="address"
            required
            className="mt-3 w-full rounded-2xl border border-flora-deep/10 bg-white/80 px-4 py-3 text-sm text-flora-muted outline-none focus:border-flora-deep/30"
          />
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-[0.35em] text-flora-muted/70">
            Note (optional)
          </label>
          <textarea
            name="note"
            rows={3}
            className="mt-3 w-full rounded-2xl border border-flora-deep/10 bg-white/80 px-4 py-3 text-sm text-flora-muted outline-none focus:border-flora-deep/30"
          />
        </div>

        <button type="submit" className="btn-primary w-full" disabled={status === "submitting"}>
          {status === "submitting" ? "Sending..." : "Send request"}
        </button>

        {message && (
          <p className="text-sm text-flora-muted/80" role="status">
            {message}
          </p>
        )}

        <Link href="/shop" className="btn-secondary w-full">
          Back to bouquets
        </Link>
      </form>
    </div>
  );
}
