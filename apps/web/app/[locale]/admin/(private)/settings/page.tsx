"use client";

import { useEffect, useState } from "react";
import { adminFetch } from "../../../../../lib/admin-api";
import type { Settings } from "../../../../../lib/types";

const inputClass =
  "admin-surface w-full text-sm text-flora-muted outline-none focus:border-flora-deep/40";

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    defaultShippingFee: "0",
    defaultShippingFeeBureau: "0",
    contactEmail: "",
    contactPhone: "",
    whatsapp: "",
    codEnabled: true,
    // Socials flattened
    instagram: "",
    facebook: "",
    tiktok: "",
    // Shipping structures
    shippingFees: [] as Array<{ wilaya: string; fee: string }>,
    shippingFeesBureau: [] as Array<{ bureau: string; fee: string }>
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);

    adminFetch<Settings>("admin/settings")
      .then((data) => {
        if (cancelled) return;

        // Parse Shipping Fees object to Array
        const feesArray = Object.entries(data.shippingFees ?? {}).map(([wilaya, fee]) => ({
          wilaya,
          fee: String(fee)
        }));

        // Parse Bureau Fees object to Array
        const bureauFeesArray = Object.entries(data.shippingFeesBureau ?? {}).map(([bureau, fee]) => ({
          bureau,
          fee: String(fee)
        }));

        const socials = data.socials as Record<string, string> ?? {};

        setForm({
          defaultShippingFee: String(data.defaultShippingFee ?? 0),
          defaultShippingFeeBureau: String(data.defaultShippingFeeBureau ?? 0),
          contactEmail: data.contactEmail ?? "",
          contactPhone: data.contactPhone ?? "",
          whatsapp: data.whatsapp ?? "",
          codEnabled: data.codEnabled ?? true,
          instagram: socials.instagram ?? "",
          facebook: socials.facebook ?? "",
          tiktok: socials.tiktok ?? "",
          shippingFees: feesArray,
          shippingFeesBureau: bureauFeesArray
        });
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSave() {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      // Reconstruct Socials JSON
      const socials: Record<string, string> = {};
      if (form.instagram) socials.instagram = form.instagram;
      if (form.facebook) socials.facebook = form.facebook;
      if (form.tiktok) socials.tiktok = form.tiktok;

      // Reconstruct Shipping JSON
      const shippingFees: Record<string, number> = {};
      form.shippingFees.forEach(item => {
        if (item.wilaya && item.fee) {
          shippingFees[item.wilaya] = Number(item.fee);
        }
      });

      // Reconstruct Bureau JSON
      const shippingFeesBureau: Record<string, number> = {};
      form.shippingFeesBureau.forEach(item => {
        if (item.bureau && item.fee) {
          shippingFeesBureau[item.bureau] = Number(item.fee);
        }
      });

      const payload = {
        defaultShippingFee: Number(form.defaultShippingFee || 0),
        defaultShippingFeeBureau: Number(form.defaultShippingFeeBureau || 0),
        contactEmail: form.contactEmail || undefined,
        contactPhone: form.contactPhone || undefined,
        whatsapp: form.whatsapp || undefined,
        codEnabled: form.codEnabled,
        socials,
        shippingFees,
        shippingFeesBureau
      };

      await adminFetch<Settings>("admin/settings", {
        method: "PATCH",
        body: JSON.stringify(payload)
      });
      setMessage("Settings updated.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  // Helper to manage lists
  const addFeeRow = () => setForm(prev => ({ ...prev, shippingFees: [...prev.shippingFees, { wilaya: "", fee: "" }] }));
  const removeFeeRow = (idx: number) => setForm(prev => ({ ...prev, shippingFees: prev.shippingFees.filter((_, i) => i !== idx) }));
  const updateFeeRow = (idx: number, field: 'wilaya' | 'fee', value: string) => {
    setForm(prev => {
      const next = [...prev.shippingFees];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, shippingFees: next };
    });
  };

  const addBureauFeeRow = () => setForm(prev => ({ ...prev, shippingFeesBureau: [...prev.shippingFeesBureau, { bureau: "", fee: "" }] }));
  const removeBureauFeeRow = (idx: number) => setForm(prev => ({ ...prev, shippingFeesBureau: prev.shippingFeesBureau.filter((_, i) => i !== idx) }));
  const updateBureauFeeRow = (idx: number, field: 'bureau' | 'fee', value: string) => {
    setForm(prev => {
      const next = [...prev.shippingFeesBureau];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, shippingFeesBureau: next };
    });
  };

  return (
    <main className="space-y-8">
      <div>
        <p className="text-[0.6rem] font-semibold uppercase tracking-[0.55em] text-flora-deep/60">
          Settings
        </p>
        <h1 className="font-display text-3xl font-semibold text-flora-deep">
          Configure delivery and contact details, Nada.
        </h1>
        <p className="text-sm text-flora-muted/70">
          Make changes here without touching any code.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Left Column: General & Contact */}
        <div className="space-y-6">
          <div className="admin-panel space-y-4">
            <h2 className="font-display text-xl font-semibold text-flora-deep">Store Contacts</h2>
            <div className="space-y-3">
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  value={form.contactEmail}
                  onChange={(e) => setForm(prev => ({ ...prev, contactEmail: e.target.value }))}
                  className={inputClass}
                  placeholder="Contact email"
                />
                <input
                  value={form.contactPhone}
                  onChange={(e) => setForm(prev => ({ ...prev, contactPhone: e.target.value }))}
                  className={inputClass}
                  placeholder="Contact phone"
                />
              </div>
              <input
                value={form.whatsapp}
                onChange={(e) => setForm(prev => ({ ...prev, whatsapp: e.target.value }))}
                className={inputClass}
                placeholder="WhatsApp number"
              />
            </div>
          </div>

          <div className="admin-panel space-y-4">
            <h2 className="font-display text-xl font-semibold text-flora-deep">Social Media</h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-20 text-xs font-semibold uppercase text-flora-muted/70">Instagram</span>
                <input
                  value={form.instagram}
                  onChange={(e) => setForm(prev => ({ ...prev, instagram: e.target.value }))}
                  className={inputClass}
                  placeholder="@username"
                />
              </div>
              <div className="flex items-center gap-3">
                <span className="w-20 text-xs font-semibold uppercase text-flora-muted/70">Facebook</span>
                <input
                  value={form.facebook}
                  onChange={(e) => setForm(prev => ({ ...prev, facebook: e.target.value }))}
                  className={inputClass}
                  placeholder="Page URL"
                />
              </div>
              <div className="flex items-center gap-3">
                <span className="w-20 text-xs font-semibold uppercase text-flora-muted/70">TikTok</span>
                <input
                  value={form.tiktok}
                  onChange={(e) => setForm(prev => ({ ...prev, tiktok: e.target.value }))}
                  className={inputClass}
                  placeholder="@username"
                />
              </div>
            </div>
          </div>

          <div className="admin-panel space-y-4">
            <h2 className="font-display text-xl font-semibold text-flora-deep">Payments</h2>
            <label className="flex items-center gap-3 rounded-lg border border-flora-deep/10 p-3 hover:bg-white/50">
              <input
                type="checkbox"
                checked={form.codEnabled}
                onChange={(e) => setForm(prev => ({ ...prev, codEnabled: e.target.checked }))}
                className="h-4 w-4 rounded border-flora-deep/20 text-flora-deep focus:ring-flora-deep"
              />
              <span className="text-sm font-medium text-flora-deep">Enable Cash on Delivery (COD)</span>
            </label>
          </div>
        </div>

        {/* Right Column: Shipping */}
        <div className="space-y-6">
          <div className="admin-panel space-y-4">
            <h2 className="font-display text-xl font-semibold text-flora-deep">Home Delivery</h2>
            <div className="flex items-center gap-4 border-b border-flora-deep/10 pb-4">
              <span className="text-sm text-flora-muted/80">Default Fee</span>
              <input
                value={form.defaultShippingFee}
                onChange={(e) => setForm(prev => ({ ...prev, defaultShippingFee: e.target.value }))}
                className={`${inputClass} max-w-[120px] text-right`}
                type="number"
                min={0}
              />
              <span className="text-sm text-flora-muted/60">DZD</span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-flora-muted/60">Wilaya Exceptions</span>
                <button type="button" onClick={addFeeRow} className="text-xs font-semibold text-flora-deep hover:underline">+ Add Rule</button>
              </div>
              {form.shippingFees.length === 0 && (
                <p className="text-xs italic text-flora-muted/50">No exceptions. Default fee applies to all.</p>
              )}
              {form.shippingFees.map((row, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    placeholder="Wilaya Code/Name"
                    value={row.wilaya}
                    onChange={(e) => updateFeeRow(idx, 'wilaya', e.target.value)}
                    className={inputClass}
                  />
                  <input
                    placeholder="Fee"
                    value={row.fee}
                    type="number"
                    onChange={(e) => updateFeeRow(idx, 'fee', e.target.value)}
                    className={`${inputClass} max-w-[100px]`}
                  />
                  <button
                    type="button"
                    onClick={() => removeFeeRow(idx)}
                    className="px-2 text-flora-muted/40 hover:text-red-500"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-panel space-y-4">
            <h2 className="font-display text-xl font-semibold text-flora-deep">Bureau Pickup</h2>
            <div className="flex items-center gap-4 border-b border-flora-deep/10 pb-4">
              <span className="text-sm text-flora-muted/80">Default Fee</span>
              <input
                value={form.defaultShippingFeeBureau}
                onChange={(e) => setForm(prev => ({ ...prev, defaultShippingFeeBureau: e.target.value }))}
                className={`${inputClass} max-w-[120px] text-right`}
                type="number"
                min={0}
              />
              <span className="text-sm text-flora-muted/60">DZD</span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-flora-muted/60">Specific Bureau Fees</span>
                <button type="button" onClick={addBureauFeeRow} className="text-xs font-semibold text-flora-deep hover:underline">+ Add Rule</button>
              </div>
              {form.shippingFeesBureau.length === 0 && (
                <p className="text-xs italic text-flora-muted/50">No exceptions.</p>
              )}
              {form.shippingFeesBureau.map((row, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    placeholder="Bureau Name"
                    value={row.bureau}
                    onChange={(e) => updateBureauFeeRow(idx, 'bureau', e.target.value)}
                    className={inputClass}
                  />
                  <input
                    placeholder="Fee"
                    value={row.fee}
                    type="number"
                    onChange={(e) => updateBureauFeeRow(idx, 'fee', e.target.value)}
                    className={`${inputClass} max-w-[100px]`}
                  />
                  <button
                    type="button"
                    onClick={() => removeBureauFeeRow(idx)}
                    className="px-2 text-flora-muted/40 hover:text-red-500"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="sticky bottom-6 flex justify-end">
        <div className="flex items-center gap-4 rounded-xl border border-flora-deep/10 bg-white p-2 shadow-lg">
          {message && <span className="px-3 text-sm font-medium text-emerald-600">{message}</span>}
          {error && <span className="px-3 text-sm font-medium text-red-600">{error}</span>}
          <button
            type="button"
            className="btn-primary"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </main>
  );
}
