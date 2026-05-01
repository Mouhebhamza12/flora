"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getBureausForWilaya } from "../lib/bureaus";
import { WILAYAS } from "../lib/wilayas";

const apiBase = "/api/public/proxy";

type Status = "idle" | "submitting" | "success" | "error";

const maxImages = 4;

export default function CustomRequestForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [deliveryType, setDeliveryType] = useState<"HOME" | "BUREAU">("HOME");
  const [selectedWilaya, setSelectedWilaya] = useState("");
  const [selectedBureau, setSelectedBureau] = useState("");
  const formStart = useRef(Date.now());
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imageError, setImageError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileLabel, setFileLabel] = useState("Browse files or drop here");
  const bureaus = useMemo(() => getBureausForWilaya(selectedWilaya), [selectedWilaya]);
  const hasBureauList = bureaus.length > 0;

  useEffect(() => {
    setSelectedBureau("");
  }, [selectedWilaya]);

  useEffect(() => {
    if (deliveryType === "HOME") {
      setSelectedBureau("");
    }
  }, [deliveryType]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setMessage(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    formData.delete("images");
    imageFiles.forEach((file) => formData.append("images", file));
    formData.append("formStartedAt", String(formStart.current));
    formData.append("deliveryType", deliveryType);

    try {
      const res = await fetch(`${apiBase}/custom-requests`, {
        method: "POST",
        body: formData
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { message?: string | string[] };
        const errorMessage = Array.isArray(data.message) ? data.message[0] : data.message;
        throw new Error(errorMessage || "Request failed");
      }

      setStatus("success");
      setMessage("Request sent. We will contact you shortly.");
      form.reset();
      formStart.current = Date.now();
      setImageFiles([]);
      setImageError(null);
      setFileLabel("Browse files or drop here");
    } catch (err) {
      setStatus("error");
      setMessage((err as Error).message || "Unable to send the request. Please try again.");
    }
  }

  function updateFiles(nextFiles: File[]) {
    if (!nextFiles.length) {
      setImageFiles([]);
      setImageError(null);
      setFileLabel("Browse files or drop here");
      return;
    }

    if (nextFiles.length > maxImages) {
      setImageError(`Max ${maxImages} images.`);
    } else {
      setImageError(null);
    }

    const limited = nextFiles.slice(0, maxImages);
    setImageFiles(limited);

    if (limited.length === 1) {
      setFileLabel(limited[0].name);
      return;
    }
    setFileLabel(`${limited.length} files selected`);
  }

  function handleDrop(files: FileList) {
    updateFiles(Array.from(files));
  }

  return (
    <div className="mx-auto max-w-2xl bg-rose-cream p-8 md:p-12">
      <form className="mt-12 grid gap-8" onSubmit={handleSubmit}>
        <div className="hidden">
          <label>Leave this field empty</label>
          <input name="honeypot" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        {/* Contact Details Section */}
        <div className="bg-rose-ivory border border-flora-deep/10 p-8 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-flora-deep/60">
              Contact Details
            </p>
            <h2 className="mt-2 font-display text-2xl font-medium text-flora-deep">
              Custom order form
            </h2>
            <p className="mt-2 text-sm text-flora-muted/70">
              We’re excited to design with you. Submit this form and we’ll contact you to confirm.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-flora-muted/60">
                Full Name
              </label>
              <input
                name="fullName"
                type="text"
                required
                placeholder="Your name"
                className="mt-2 w-full rounded-md border border-flora-deep/10 bg-white px-4 py-3 text-sm text-flora-muted placeholder:text-flora-muted/40 focus:border-flora-deep/30 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-flora-muted/60">
                Phone Number
              </label>
              <input
                name="phone"
                type="tel"
                required
                placeholder="+213"
                className="mt-2 w-full rounded-md border border-flora-deep/10 bg-white px-4 py-3 text-sm text-flora-muted placeholder:text-flora-muted/40 focus:border-flora-deep/30 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-flora-muted/60">
                Occasion
              </label>
              <input
                name="occasion"
                type="text"
                placeholder="Wedding, engagement, etc."
                className="mt-2 w-full rounded-md border border-flora-deep/10 bg-white px-4 py-3 text-sm text-flora-muted placeholder:text-flora-muted/40 focus:border-flora-deep/30 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-flora-muted/60">
                Needed By
              </label>
              <input
                name="neededByDate"
                type="date"
                className="mt-2 w-full rounded-md border border-flora-deep/10 bg-white px-4 py-3 text-sm text-flora-muted placeholder:text-flora-muted/40 focus:border-flora-deep/30 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 text-left">
            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-flora-muted/60">
              Preferred Colors
            </label>
            <input
              name="colors"
              type="text"
              placeholder="Ivory, blush, lilac…"
              className="mt-2 w-full rounded-md border border-flora-deep/10 bg-white px-4 py-3 text-sm text-flora-muted placeholder:text-flora-muted/40 focus:border-flora-deep/30 focus:outline-none"
            />
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-flora-muted/60">
                Budget Min (DA)
              </label>
              <input
                name="budgetMin"
                type="number"
                min={0}
                placeholder="3000"
                className="mt-2 w-full rounded-md border border-flora-deep/10 bg-white px-4 py-3 text-sm text-flora-muted placeholder:text-flora-muted/40 focus:border-flora-deep/30 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-flora-muted/60">
                Budget Max (DA)
              </label>
              <input
                name="budgetMax"
                type="number"
                min={0}
                placeholder="8000"
                className="mt-2 w-full rounded-md border border-flora-deep/10 bg-white px-4 py-3 text-sm text-flora-muted placeholder:text-flora-muted/40 focus:border-flora-deep/30 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Delivery Section */}
        <div className="bg-rose-ivory border border-flora-deep/10 p-8 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-flora-deep/60">
              Delivery
            </p>
            <p className="mt-2 text-sm text-flora-muted/70">
              Choose home delivery or bureau pickup.
            </p>
          </div>

          <div className="mt-8">
            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-flora-muted/60">
              Delivery Type
            </label>
            <div className="mt-2 grid gap-4 md:grid-cols-2">
              {[
                { value: "HOME", label: "Home delivery" },
                { value: "BUREAU", label: "Bureau pickup" }
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setDeliveryType(option.value as "HOME" | "BUREAU")}
                  className={`rounded-md border px-4 py-3 text-sm font-medium transition-colors ${deliveryType === option.value
                    ? "border-flora-deep bg-flora-deep text-white"
                    : "border-flora-deep/10 bg-white text-flora-muted hover:border-flora-deep/30"
                    }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className={`mt-6 grid gap-6 ${deliveryType === "HOME" ? "md:grid-cols-2" : ""}`}>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-flora-muted/60">
                Wilaya
              </label>
              <div className="relative mt-2">
                <select
                  name="wilaya"
                  required
                  value={selectedWilaya}
                  onChange={(event) => setSelectedWilaya(event.target.value)}
                  className="w-full appearance-none rounded-md border border-flora-deep/10 bg-white px-4 py-3 text-sm text-flora-muted placeholder:text-flora-muted/40 focus:border-flora-deep/30 focus:outline-none"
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
                <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-flora-muted/50">
                  ↓
                </div>
              </div>
            </div>
            {deliveryType === "HOME" && (
              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-flora-muted/60">
                  City
                </label>
                <input
                  name="city"
                  type="text"
                  placeholder="City"
                  className="mt-2 w-full rounded-md border border-flora-deep/10 bg-white px-4 py-3 text-sm text-flora-muted placeholder:text-flora-muted/40 focus:border-flora-deep/30 focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="mt-6">
            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-flora-muted/60">
              Delivery Address
            </label>
            {deliveryType === "HOME" ? (
              <input
                name="address"
                type="text"
                placeholder="Street, building, apartment…"
                required
                className="mt-2 w-full rounded-md border border-flora-deep/10 bg-white px-4 py-3 text-sm text-flora-muted placeholder:text-flora-muted/40 focus:border-flora-deep/30 focus:outline-none"
              />
            ) : (
              <p className="mt-2 rounded-md border border-flora-deep/10 bg-white/50 px-4 py-3 text-sm text-flora-muted/70 italic">
                No address needed for bureau pickup.
              </p>
            )}
          </div>

          {deliveryType === "BUREAU" && (
            <div className="mt-6">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-flora-muted/60">
                Bureau in {selectedWilaya || "wilaya"}
              </label>
              {hasBureauList ? (
                <div className="relative mt-2">
                  <select
                    name="bureauName"
                    required
                    value={selectedBureau}
                    onChange={(event) => setSelectedBureau(event.target.value)}
                    disabled={!selectedWilaya}
                    className="w-full appearance-none rounded-md border border-flora-deep/10 bg-white px-4 py-3 text-sm text-flora-muted placeholder:text-flora-muted/40 focus:border-flora-deep/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="" disabled>
                      {selectedWilaya ? "Select bureau" : "Select wilaya first"}
                    </option>
                    {bureaus.map((bureau) => (
                      <option key={bureau} value={bureau}>
                        {bureau}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-flora-muted/50">
                    ↓
                  </div>
                </div>
              ) : (
                <input
                  name="bureauName"
                  type="text"
                  required
                  placeholder="Type the bureau name"
                  className="mt-2 w-full rounded-md border border-flora-deep/10 bg-white px-4 py-3 text-sm text-flora-muted placeholder:text-flora-muted/40 focus:border-flora-deep/30 focus:outline-none"
                />
              )}
            </div>
          )}
        </div>

        {/* Inspiration Section */}
        <div className="bg-rose-ivory border border-flora-deep/10 p-8 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-flora-deep/60">
              Inspiration
            </p>
            <p className="mt-2 text-sm text-flora-muted/70">
              Share details and upload inspiration photos (optional).
            </p>
          </div>

          <div className="mt-8">
            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-flora-muted/60">
              Describe your bouquet
            </label>
            <textarea
              name="description"
              rows={4}
              placeholder="Style, size, finishing…"
              className="mt-2 w-full rounded-md border border-flora-deep/10 bg-white px-4 py-3 text-sm text-flora-muted placeholder:text-flora-muted/40 focus:border-flora-deep/30 focus:outline-none"
            />
          </div>

          <div className="mt-6">
            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-flora-muted/60">
              Upload Inspiration Photos
            </label>
            <div
              className={`mt-2 rounded-xl border border-dashed bg-white px-6 py-12 text-center transition ${isDragging
                ? "border-flora-deep bg-flora-lilac/10"
                : "border-flora-deep/20 hover:border-flora-deep/40"
                }`}
              onDragEnter={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setIsDragging(true);
              }}
              onDragOver={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setIsDragging(true);
              }}
              onDragLeave={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setIsDragging(false);
              }}
              onDrop={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setIsDragging(false);
                if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
                  handleDrop(event.dataTransfer.files);
                }
              }}
            >
              <input
                ref={fileInputRef}
                name="images"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                className="hidden"
                onChange={(event) => updateFiles(Array.from(event.currentTarget.files ?? []))}
              />
              <button
                type="button"
                className="mx-auto flex w-full max-w-sm flex-col items-center gap-3"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="grid h-10 w-10 place-items-center rounded-full bg-flora-deep/5 text-flora-deep transition group-hover:bg-flora-deep/10">
                  <span className="text-xl">↑</span>
                </div>
                <div className="font-display text-lg font-medium text-flora-deep">
                  {fileLabel}
                </div>
                <div className="text-xs uppercase tracking-widest text-flora-muted/50">
                  PNG / JPG / WEBP • Max {maxImages}
                </div>
              </button>
            </div>
            {imageError && <p className="mt-2 text-xs text-red-600">{imageError}</p>}
          </div>
        </div>

        <div className="grid gap-3 pt-4">
          <button
            type="submit"
            className="w-full rounded-sm bg-flora-deep px-8 py-4 text-sm font-semibold uppercase tracking-widest text-white shadow-lg transition hover:bg-flora-deep/90 hover:shadow-xl disabled:opacity-70"
            disabled={status === "submitting"}
          >
            {status === "submitting" ? "Sending..." : "Send request"}
          </button>

          {message && (
            <p className={`text-center text-sm ${status === 'error' ? 'text-red-500' : 'text-flora-deep'}`} role="status">
              {message}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
