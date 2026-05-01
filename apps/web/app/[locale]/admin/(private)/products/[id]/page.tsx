"use client";

import { Link, useRouter } from "../../../../../../lib/navigation";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { adminFetch } from "../../../../../../lib/admin-api";
import { getPublicImageUrl } from "../../../../../../lib/images";
import type { Category, Product, ProductImage } from "../../../../../../lib/types";

type LocalizedInput = { en?: string; fr?: string; ar?: string };

const inputClass =
  "admin-surface w-full text-sm text-flora-muted outline-none focus:border-flora-deep/40";

const getPrimaryText = (value?: LocalizedInput, fallback = "") =>
  value?.en || value?.fr || value?.ar || fallback;

const maxProductImages = 4;

export default function AdminProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [imageError, setImageError] = useState<string | null>(null);

  const [form, setForm] = useState({
    nameEn: "",
    nameFr: "",
    nameAr: "",
    descriptionEn: "",
    descriptionFr: "",
    descriptionAr: "",
    colorPaletteEn: "",
    colorPaletteFr: "",
    colorPaletteAr: "",
    finishingEn: "",
    finishingFr: "",
    finishingAr: "",
    deliveryNote: "",
    priceCents: "",
    currency: "DZD",
    isPublished: true,
    isAvailable: true,
    stock: "0",
    categoryId: "",
    slug: "",
    tags: ""
  });

  const tagList = useMemo(
    () =>
      form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    [form.tags]
  );

  const loadProduct = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [productList, categoryList] = await Promise.all([
        adminFetch<Product[]>("admin/products"),
        adminFetch<Category[]>("admin/categories")
      ]);
      const found = productList.find((item) => item.id === id) ?? null;
      setProduct(found);
      setCategories(categoryList);
      if (found) {
        setForm({
          nameEn: found.name?.en ?? "",
          nameFr: found.name?.fr ?? "",
          nameAr: found.name?.ar ?? "",
          descriptionEn: found.description?.en ?? "",
          descriptionFr: found.description?.fr ?? "",
          descriptionAr: found.description?.ar ?? "",
          colorPaletteEn: found.colorPalette?.en ?? "",
          colorPaletteFr: found.colorPalette?.fr ?? "",
          colorPaletteAr: found.colorPalette?.ar ?? "",
          finishingEn: found.finishing?.en ?? "",
          finishingFr: found.finishing?.fr ?? "",
          finishingAr: found.finishing?.ar ?? "",
          deliveryNote: found.deliveryNote ?? "",
          priceCents: String(found.priceCents),
          currency: found.currency ?? "DZD",
          isPublished: found.isPublished,
          isAvailable: found.isAvailable,
          stock: String(found.stock ?? 0),
          categoryId: found.category?.id ?? "",
          slug: found.slug ?? "",
          tags: found.tags?.map((tag) => tag.tag.name).join(", ") ?? ""
        });
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
  }, [id]);

  function buildLocalized(input: {
    en: string;
    fr: string;
    ar: string;
  }): LocalizedInput {
    const payload: LocalizedInput = {};
    if (input.en) payload.en = input.en;
    if (input.fr) payload.fr = input.fr;
    if (input.ar) payload.ar = input.ar;
    return payload;
  }

  async function handleSave() {
    if (!id) return;
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const payload = {
        name: buildLocalized({
          en: form.nameEn,
          fr: form.nameFr,
          ar: form.nameAr
        }),
        description: buildLocalized({
          en: form.descriptionEn,
          fr: form.descriptionFr,
          ar: form.descriptionAr
        }),
        colorPalette: buildLocalized({
          en: form.colorPaletteEn,
          fr: form.colorPaletteFr,
          ar: form.colorPaletteAr
        }),
        finishing: buildLocalized({
          en: form.finishingEn,
          fr: form.finishingFr,
          ar: form.finishingAr
        }),
        deliveryNote: form.deliveryNote,
        priceCents: Number(form.priceCents || 0),
        currency: form.currency || "DZD",
        isPublished: form.isPublished,
        isAvailable: form.isAvailable,
        stock: Number(form.stock || 0),
        categoryId: form.categoryId || null,
        slug: form.slug || undefined,
        tags: tagList.length ? tagList : []
      };

      const updated = await adminFetch<Product>(`admin/products/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload)
      });
      setProduct(updated);
      setMessage("Product updated.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!id) return;
    if (!confirm("Delete this product?")) return;
    try {
      await adminFetch(`admin/products/${id}`, { method: "DELETE" });
      router.replace("/admin/products");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleUpload() {
    if (!id || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const body = new FormData();
      files.forEach((file) => body.append("images", file));
      await adminFetch(`admin/products/${id}/images`, {
        method: "POST",
        body
      });
      setFiles([]);
      setImageError(null);
      await loadProduct();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
    }
  }

  async function handleRemoveImage(image: ProductImage) {
    if (!id) return;
    if (!confirm("Remove this image?")) return;
    try {
      await adminFetch(`admin/products/${id}/images/${image.id}`, {
        method: "DELETE"
      });
      await loadProduct();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  if (loading) {
    return <main className="text-sm text-flora-muted/70">Loading product...</main>;
  }

  if (!product) {
    return (
      <main className="space-y-4">
        <p className="text-sm text-flora-muted/70">Product not found.</p>
        <Link href="/admin/products" className="btn-secondary w-fit">
          Back to products
        </Link>
      </main>
    );
  }

  const maxedOut = (product.images?.length ?? 0) >= maxProductImages;

  return (
    <main className="space-y-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[0.6rem] font-semibold uppercase tracking-[0.55em] text-flora-deep/60">
            Bouquet detail
          </p>
          <h1 className="font-display text-3xl font-semibold text-flora-deep">
            {getPrimaryText(product.name, product.slug)}
          </h1>
          <p className="text-sm text-flora-muted/70">{product.slug}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/products" className="btn-ghost w-fit">
            Back
          </Link>
          <button type="button" className="btn-secondary" onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr,0.9fr]">
        <div className="admin-panel space-y-4">
          <h2 className="font-display text-2xl font-semibold text-flora-deep">
            Edit bouquet
          </h2>
          <div className="grid gap-3">
            <input
              value={form.nameEn}
              onChange={(event) => setForm((prev) => ({ ...prev, nameEn: event.target.value }))}
              className={inputClass}
              placeholder="Name (EN)"
            />
            <input
              value={form.nameFr}
              onChange={(event) => setForm((prev) => ({ ...prev, nameFr: event.target.value }))}
              className={inputClass}
              placeholder="Name (FR)"
            />
            <input
              value={form.nameAr}
              onChange={(event) => setForm((prev) => ({ ...prev, nameAr: event.target.value }))}
              className={`${inputClass} text-right`}
              placeholder="Name (AR)"
            />
            <textarea
              value={form.descriptionEn}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, descriptionEn: event.target.value }))
              }
              className={`${inputClass} min-h-[100px]`}
              placeholder="Description (EN)"
            />
            <textarea
              value={form.descriptionFr}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, descriptionFr: event.target.value }))
              }
              className={`${inputClass} min-h-[100px]`}
              placeholder="Description (FR)"
            />
            <textarea
              value={form.descriptionAr}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, descriptionAr: event.target.value }))
              }
              className={`${inputClass} min-h-[100px] text-right`}
              placeholder="Description (AR)"
            />
            <div className="space-y-2">
              <label className="text-[0.6rem] font-semibold uppercase tracking-widest text-flora-deep/40">Color Palette</label>
              <div className="grid gap-2">
                <input
                  value={form.colorPaletteEn}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, colorPaletteEn: event.target.value }))
                  }
                  className={inputClass}
                  placeholder="English (Lavender, ivory...)"
                />
                <input
                  value={form.colorPaletteFr}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, colorPaletteFr: event.target.value }))
                  }
                  className={inputClass}
                  placeholder="Français"
                />
                <input
                  value={form.colorPaletteAr}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, colorPaletteAr: event.target.value }))
                  }
                  className={`${inputClass} text-right`}
                  placeholder="العربية"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[0.6rem] font-semibold uppercase tracking-widest text-flora-deep/40">Finishing</label>
              <div className="grid gap-2">
                <input
                  value={form.finishingEn}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, finishingEn: event.target.value }))
                  }
                  className={inputClass}
                  placeholder="English (Premium satin wrap)"
                />
                <input
                  value={form.finishingFr}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, finishingFr: event.target.value }))
                  }
                  className={inputClass}
                  placeholder="Français"
                />
                <input
                  value={form.finishingAr}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, finishingAr: event.target.value }))
                  }
                  className={`${inputClass} text-right`}
                  placeholder="العربية"
                />
              </div>
            </div>
            <input
              value={form.deliveryNote}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, deliveryNote: event.target.value }))
              }
              className={inputClass}
              placeholder="Delivery note (1–3 days)"
            />
            <div className="grid gap-3 md:grid-cols-2">
              <input
                value={form.priceCents}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, priceCents: event.target.value }))
                }
                className={inputClass}
                placeholder="Price (DZD)"
                type="number"
                min={0}
              />
              <input
                value={form.stock}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, stock: event.target.value }))
                }
                className={inputClass}
                placeholder="Stock"
                type="number"
                min={0}
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <input
                value={form.slug}
                onChange={(event) => setForm((prev) => ({ ...prev, slug: event.target.value }))}
                className={inputClass}
                placeholder="Slug (optional)"
              />
              <select
                value={form.categoryId}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, categoryId: event.target.value }))
                }
                className={inputClass}
              >
                <option value="">No category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {getPrimaryText(category.name, category.slug)}
                  </option>
                ))}
              </select>
            </div>
            <input
              value={form.tags}
              onChange={(event) => setForm((prev) => ({ ...prev, tags: event.target.value }))}
              className={inputClass}
              placeholder="Tags (comma separated)"
            />
            <div className="flex flex-wrap gap-3 text-sm text-flora-muted/80">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, isPublished: event.target.checked }))
                  }
                />
                Published
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, isAvailable: event.target.checked }))
                  }
                />
                Available
              </label>
            </div>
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

        <div className="admin-panel space-y-4">
          <h2 className="font-display text-2xl font-semibold text-flora-deep">
            Bouquet images
          </h2>
          <div className="grid gap-3 text-sm text-flora-muted/70">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              disabled={maxedOut}
              onChange={(event) => {
                const selected = Array.from(event.target.files ?? []);
                if (selected.length > maxProductImages) {
                  setImageError(`Max ${maxProductImages} images per bouquet.`);
                } else {
                  setImageError(null);
                }
                setFiles(selected.slice(0, maxProductImages));
              }}
              className="text-sm text-flora-muted"
            />
            <button
              type="button"
              className="btn-secondary w-full"
              onClick={handleUpload}
              disabled={uploading || maxedOut}
            >
              {uploading ? "Uploading..." : "Upload images"}
            </button>
            {maxedOut && (
              <p className="text-xs text-flora-muted/70">
                Max {maxProductImages} images reached. Remove one to upload another.
              </p>
            )}
            {imageError && <p className="text-xs text-red-700">{imageError}</p>}
          </div>
          {product.images && product.images.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {product.images.map((image) => (
                <div
                  key={image.id}
                  className="admin-surface overflow-hidden"
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-flora-deep/5">
                    <img
                      src={getPublicImageUrl(image.key) ?? ""}
                      alt={image.alt ?? "Bouquet image"}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="mt-3 flex items-start justify-between gap-3 text-sm text-flora-muted/80">
                    <span className="truncate">{image.key}</span>
                    <button
                      type="button"
                      className="btn-ghost shrink-0"
                      onClick={() => handleRemoveImage(image)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-flora-muted/70">No images uploaded yet.</p>
          )}
        </div>
      </div>
    </main>
  );
}
