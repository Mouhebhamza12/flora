"use client";

import { useEffect, useMemo, useState } from "react";
import { adminFetch } from "../../../../../lib/admin-api";
import { getPublicImageUrl } from "../../../../../lib/images";
import type { CustomRequest, CustomRequestStatus } from "../../../../../lib/admin-types";

const statusOptions: CustomRequestStatus[] = [
  "NEW",
  "REVIEWING",
  "QUOTED",
  "ACCEPTED",
  "DECLINED",
  "CONVERTED"
];

const statusLabels: Record<CustomRequestStatus, string> = {
  NEW: "Received",
  REVIEWING: "Discussing",
  QUOTED: "Quoted",
  ACCEPTED: "Confirmed",
  DECLINED: "Closed",
  CONVERTED: "Converted"
};

const inputClass =
  "admin-surface w-full text-sm text-flora-muted outline-none focus:border-flora-deep/40";

const formatMoney = (amount?: number | null) =>
  typeof amount === "number" ? `${amount.toLocaleString("fr-DZ")} DZD` : "-";

export default function AdminCustomRequestsPage() {
  const [requests, setRequests] = useState<CustomRequest[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [converting, setConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [status, setStatus] = useState<CustomRequestStatus>("NEW");
  const [adminNotes, setAdminNotes] = useState("");
  const [showConvert, setShowConvert] = useState(false);
  const [showUpdate, setShowUpdate] = useState(false);
  const [convertForm, setConvertForm] = useState({
    deliveryType: "HOME",
    bureauName: "",
    address: "",
    wilaya: "",
    city: "",
    priceCents: ""
  });

  const selected = useMemo(
    () => requests.find((req) => req.id === selectedId) ?? null,
    [requests, selectedId]
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    adminFetch<CustomRequest[]>("admin/custom-requests")
      .then((data) => {
        if (cancelled) return;
        setRequests(data);
        if (data.length > 0) {
          setSelectedId(data[0].id);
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

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    setStatus(selected.status);
    setAdminNotes(selected.adminNotes ?? "");
    setConvertForm((prev) => ({
      ...prev,
      deliveryType: selected.deliveryType ?? "HOME",
      bureauName: selected.bureauName ?? "",
      address: selected.address ?? "",
      wilaya: selected.wilaya ?? "",
      city: selected.city ?? ""
    }));
  }, [selected]);

  const whatsappMessage = selected
    ? `Hi ${selected.customerName}, this is Nada from Flora. I reviewed your bouquet request and would love to confirm details: ${selected.occasion ?? "custom bouquet"}. Reply with your preferred colors and delivery date.`
    : "";

  const phoneDigits = selected?.phone?.replace(/\D/g, "") ?? "";
  const whatsappLink = phoneDigits ? `https://wa.me/${phoneDigits}` : undefined;

  async function handleUpdate() {
    if (!selected) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await adminFetch<CustomRequest>(
        `admin/custom-requests/${selected.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ status, adminNotes })
        }
      );
      setRequests((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setMessage("Request updated.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function handleConvert() {
    if (!selected) return;
    setConverting(true);
    setError(null);
    setMessage(null);
    try {
      await adminFetch(`admin/custom-requests/${selected.id}/convert-to-order`, {
        method: "POST",
        body: JSON.stringify({
          deliveryType: convertForm.deliveryType,
          bureauName: convertForm.bureauName || undefined,
          address: convertForm.address || undefined,
          wilaya: convertForm.wilaya,
          city: convertForm.city || undefined,
          priceCents: Number(convertForm.priceCents || 0)
        })
      });
      setMessage("Request converted to order.");
      setRequests((prev) =>
        prev.map((item) =>
          item.id === selected.id ? { ...item, status: "CONVERTED" } : item
        )
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setConverting(false);
    }
  }

  async function handleCopyMessage() {
    if (!whatsappMessage) return;
    await navigator.clipboard.writeText(whatsappMessage);
    setMessage("WhatsApp message copied.");
  }

  return (
    <main className="space-y-8">
      <div>
        <p className="text-[0.6rem] font-semibold uppercase tracking-[0.55em] text-flora-deep/60">
          Custom requests
        </p>
        <h1 className="font-display text-3xl font-semibold text-flora-deep">
          Nada, these are your bespoke stories.
        </h1>
        <p className="text-sm text-flora-muted/70">
          Inspiration first. Details second. Logistics last.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[300px,1fr]">
        <div className="admin-panel h-fit space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-flora-deep">
              Inflow
            </h2>
            <span className="text-xs text-flora-muted/60">{requests.length} requests</span>
          </div>

          {loading && <div className="space-y-2">{[1, 2, 3].map(i => <div key={i} className="h-20 w-full animate-pulse rounded bg-flora-deep/5" />)}</div>}

          {!loading && requests.length === 0 && (
            <p className="text-sm text-flora-muted/70">No custom requests yet.</p>
          )}

          {!loading && requests.length > 0 && (
            <div className="grid gap-2">
              {requests.map((request) => (
                <button
                  key={request.id}
                  type="button"
                  onClick={() => setSelectedId(request.id)}
                  className={`w-full rounded-lg text-left transition-all ${selectedId === request.id
                      ? "bg-white shadow-sm ring-1 ring-flora-deep/10"
                      : "hover:bg-white/50"
                    }`}
                >
                  <div className="p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-display font-semibold text-flora-deep">
                        {request.customerName}
                      </span>
                      <span className="text-[0.6rem] font-semibold uppercase tracking-wider text-flora-muted/60">
                        {request.createdAt ? new Date(request.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ""}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="text-xs text-flora-muted/80 line-clamp-1">{request.occasion ?? "Custom Bouquet"}</span>
                      <span className={`inline-block h-2 w-2 rounded-full ${request.status === 'NEW' ? 'bg-emerald-400' : 'bg-flora-deep/20'}`} />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          {!selected ? (
            <div className="flex h-64 items-center justify-center rounded-2xl border-2 border-dashed border-flora-deep/10 bg-white/30">
              <p className="text-flora-muted/60">Select a story to begin.</p>
            </div>
          ) : (
            <>
              {/* Header & Actions */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="font-display text-3xl font-semibold text-flora-deep">
                      {selected.customerName}
                    </h2>
                    <span className="rounded-full bg-flora-deep/5 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-widest text-flora-deep">
                      {statusLabels[selected.status]}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-flora-muted/70">
                    {selected.phone} • {selected.wilaya ?? "No location"}
                  </p>
                </div>
                <div className="flex gap-2">
                  {whatsappLink && (
                    <a href={whatsappLink} target="_blank" rel="noreferrer" className="btn-secondary btn-ripple text-xs">
                      WhatsApp
                    </a>
                  )}
                  {selected.phone && (
                    <a href={`tel:${selected.phone}`} className="btn-secondary btn-ripple text-xs">
                      Call
                    </a>
                  )}
                </div>
              </div>

              {/* Inspiration Gallery (Top Priority) */}
              {selected.images.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                  {selected.images.map((image) => (
                    <a
                      key={image.id}
                      href={getPublicImageUrl(image.key) ?? "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="group relative aspect-[4/5] overflow-hidden rounded-xl bg-flora-deep/5 shadow-sm transition hover:shadow-md"
                    >
                      <img
                        src={getPublicImageUrl(image.key) ?? ""}
                        alt="Inspiration"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/10" />
                    </a>
                  ))}
                </div>
              ) : (
                <div className="flex h-32 items-center justify-center rounded-xl bg-flora-deep/5 text-sm text-flora-muted/50 italic">
                  No inspiration images provided.
                </div>
              )}

              <div className="grid gap-6 md:grid-cols-2">
                {/* The Story Card */}
                <div className="rounded-xl border border-flora-deep/10 bg-white p-6 shadow-sm">
                  <p className="mb-4 text-[0.6rem] font-semibold uppercase tracking-[0.4em] text-flora-deep/40">
                    The Story
                  </p>
                  <div className="space-y-4">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-flora-muted/60">Occasion</span>
                      <p className="font-display text-lg text-flora-deep">{selected.occasion ?? "Just because"}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-flora-muted/60">Palette</span>
                      <div className="mt-1 flex flex-wrap gap-2">
                        {selected.colors ? selected.colors.split(',').map((c, i) => (
                          <span key={i} className="inline-block rounded-md bg-flora-deep/5 px-2 py-1 text-xs text-flora-deep">{c.trim()}</span>
                        )) : <span className="text-sm italic text-flora-muted/60">Artist's choice</span>}
                      </div>
                    </div>
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-flora-muted/60">Notes</span>
                      <p className="mt-1 text-sm leading-relaxed text-flora-muted/90">
                        {selected.description || "No specific details."}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Logistics Card */}
                <div className="rounded-xl border border-flora-deep/10 bg-white/60 p-6">
                  <p className="mb-4 text-[0.6rem] font-semibold uppercase tracking-[0.4em] text-flora-deep/40">
                    Logistics
                  </p>
                  <div className="space-y-4 text-sm">
                    <div className="flex justify-between border-b border-flora-deep/5 pb-2">
                      <span className="text-flora-muted/70">Budget</span>
                      <span className="font-semibold text-flora-deep">{formatMoney(selected.budgetMin)} - {formatMoney(selected.budgetMax)}</span>
                    </div>
                    <div className="flex justify-between border-b border-flora-deep/5 pb-2">
                      <span className="text-flora-muted/70">Needed By</span>
                      <span className="font-semibold text-flora-deep">
                        {selected.neededByDate ? new Date(selected.neededByDate).toLocaleDateString() : "Flexible"}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-flora-deep/5 pb-2">
                      <span className="text-flora-muted/70">Delivery</span>
                      <span className="font-semibold text-flora-deep">{selected.deliveryType}</span>
                    </div>
                    <div className="pt-2">
                      <span className="block text-xs text-flora-muted/70">Address</span>
                      <p className="mt-1 text-flora-deep">
                        {selected.deliveryType === 'BUREAU'
                          ? `Pickup at: ${selected.bureauName ?? 'Main Bureau'}`
                          : `${selected.address}, ${selected.city}, ${selected.wilaya}`
                        }
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Collapsible Actions */}
              <div className="space-y-4 rounded-xl bg-orange-50/50 p-1">
                {/* Status Update Toggle */}
                <div className="rounded-lg bg-white shadow-sm ring-1 ring-flora-deep/5">
                  <button
                    onClick={() => setShowUpdate(!showUpdate)}
                    className="flex w-full items-center justify-between p-4 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-2 w-2 rounded-full ${showUpdate ? 'bg-flora-deep' : 'bg-flora-deep/20'}`} />
                      <span className="font-display font-semibold text-flora-deep">Update Status & Notes</span>
                    </div>
                    <span className="text-xs text-flora-muted/60">{showUpdate ? 'Close' : 'Expand'}</span>
                  </button>

                  {showUpdate && (
                    <div className="border-t border-flora-deep/5 p-4 pt-0 mt-4">
                      <div className="grid gap-4 md:grid-cols-[200px,1fr]">
                        <div className="space-y-2">
                          <label className="text-xs font-semibold uppercase text-flora-muted/70">Stage</label>
                          <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value as CustomRequestStatus)}
                            className={inputClass}
                          >
                            {statusOptions.map(opt => (
                              <option key={opt} value={opt}>{statusLabels[opt]}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-semibold uppercase text-flora-muted/70">Private Notes</label>
                          <textarea
                            value={adminNotes}
                            onChange={(e) => setAdminNotes(e.target.value)}
                            className={`${inputClass} min-h-[80px]`}
                            placeholder="Internal notes for Nada..."
                          />
                        </div>
                      </div>
                      <div className="mt-4 flex justify-end gap-3">
                        <button type="button" onClick={() => handleCopyMessage()} className="btn-ghost text-xs">
                          Copy WhatsApp Reply
                        </button>
                        <button type="button" onClick={handleUpdate} disabled={saving} className="btn-secondary">
                          {saving ? "Saving..." : "Save Changes"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Convert Toggle */}
                <div className="rounded-lg border border-dashed border-flora-deep/20 transition-colors hover:bg-white/50">
                  <button
                    onClick={() => setShowConvert(!showConvert)}
                    className="flex w-full items-center justify-between p-4 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg">✨</span>
                      <span className="font-display font-semibold text-flora-deep">Convert to Order</span>
                    </div>
                    <span className="rounded-full bg-flora-deep/5 px-3 py-1 text-xs font-medium text-flora-deep">
                      {showConvert ? 'Cancel' : 'Start'}
                    </span>
                  </button>

                  {showConvert && (
                    <div className="border-t border-flora-deep/10 p-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-4">
                          <p className="text-xs uppercase text-flora-muted/70">Delivery Details</p>
                          <select
                            value={convertForm.deliveryType}
                            onChange={(e) => setConvertForm(prev => ({ ...prev, deliveryType: e.target.value }))}
                            className={inputClass}
                          >
                            <option value="HOME">Home delivery</option>
                            <option value="BUREAU">Bureau pickup</option>
                          </select>
                          {convertForm.deliveryType === "BUREAU" ? (
                            <input
                              value={convertForm.bureauName}
                              onChange={(e) => setConvertForm(prev => ({ ...prev, bureauName: e.target.value }))}
                              className={inputClass}
                              placeholder="Bureau name"
                            />
                          ) : (
                            <input
                              value={convertForm.address}
                              onChange={(e) => setConvertForm(prev => ({ ...prev, address: e.target.value }))}
                              className={inputClass}
                              placeholder="Delivery address"
                            />
                          )}
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              value={convertForm.wilaya}
                              onChange={(e) => setConvertForm(prev => ({ ...prev, wilaya: e.target.value }))}
                              className={inputClass}
                              placeholder="Wilaya"
                            />
                            <input
                              value={convertForm.city}
                              onChange={(e) => setConvertForm(prev => ({ ...prev, city: e.target.value }))}
                              className={inputClass}
                              placeholder="City"
                            />
                          </div>
                        </div>
                        <div className="space-y-4">
                          <p className="text-xs uppercase text-flora-muted/70">Finalizing</p>
                          <input
                            value={convertForm.priceCents}
                            onChange={(e) => setConvertForm(prev => ({ ...prev, priceCents: e.target.value }))}
                            className={inputClass}
                            placeholder="Agreed Price (DZD)"
                            type="number"
                            min={0}
                          />
                          <button
                            type="button"
                            className="btn-primary w-full"
                            onClick={handleConvert}
                            disabled={converting}
                          >
                            {converting ? "Creating Order..." : "Confirm Convert"}
                          </button>
                          {message && <p className="text-center text-xs text-green-600">{message}</p>}
                          {error && <p className="text-center text-xs text-red-600">{error}</p>}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
