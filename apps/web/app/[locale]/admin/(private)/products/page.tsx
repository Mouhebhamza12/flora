"use client";

import { Link } from "../../../../../lib/navigation";
import { useEffect, useMemo, useState } from "react";
import { adminFetch } from "../../../../../lib/admin-api";
import type { Category, Product } from "../../../../../lib/types";

type LocalizedInput = { en?: string; fr?: string; ar?: string };

type FilterStatus = "all" | "published" | "draft" | "hidden";

const inputClass =
  "w-full rounded-md border border-flora-deep/10 bg-white/50 px-3 py-2 text-sm text-flora-muted outline-none transition focus:border-flora-deep/50 focus:bg-white";

const labelClass = "text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-flora-deep/60 mb-1 block";

const getPrimaryText = (value?: LocalizedInput, fallback = "") =>
  value?.en || value?.fr || value?.ar || fallback;

const maxProductImages = 4;

const formatPrice = (amount: number, currency = "DZD") =>
  new Intl.NumberFormat("fr-DZ", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(amount);

function Skeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-8 w-1/3 rounded bg-flora-deep/5"></div>
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 w-full rounded bg-flora-deep/5"></div>
        ))}
      </div>
    </div>
  );
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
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

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      adminFetch<Product[]>("admin/products"),
      adminFetch<Category[]>("admin/categories")
    ])
      .then(([productList, categoryList]) => {
        if (cancelled) return;
        setProducts(productList);
        setCategories(categoryList);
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
    if (imageFiles.length === 0) {
      setImagePreviews([]);
      return;
    }

    const urls = imageFiles.map((file) => URL.createObjectURL(file));
    setImagePreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [imageFiles]);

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

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesSearch = !query
        ? true
        : [product.slug, getPrimaryText(product.name, "")]
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesCategory = categoryFilter
        ? product.category?.id === categoryFilter
        : true;

      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "published"
            ? product.isPublished
            : statusFilter === "draft"
              ? !product.isPublished
              : !product.isAvailable;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  async function handleCreate() {
    setCreating(true);
    setError(null);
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
        deliveryNote: form.deliveryNote || undefined,
        priceCents: Number(form.priceCents || 0),
        currency: form.currency || "DZD",
        isPublished: form.isPublished,
        isAvailable: form.isAvailable,
        stock: Number(form.stock || 0),
        categoryId: form.categoryId || undefined,
        slug: form.slug || undefined,
        tags: tagList.length ? tagList : undefined
      };

      const created = await adminFetch<Product>("admin/products", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      if (imageFiles.length > 0) {
        const body = new FormData();
        imageFiles.forEach((file) => body.append("images", file));
        await adminFetch(`admin/products/${created.id}/images`, {
          method: "POST",
          body
        });
      }

      setProducts((prev) => [created, ...prev]);
      setForm((prev) => ({
        ...prev,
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
        stock: "0",
        slug: "",
        tags: ""
      }));
      setImageFiles([]);
      setImageError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this product?")) return;
    try {
      await adminFetch(`admin/products/${id}`, { method: "DELETE" });
      setProducts((prev) => prev.filter((product) => product.id !== id));
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <main className="space-y-8">
      <div>
        <p className="text-[0.6rem] font-semibold uppercase tracking-[0.55em] text-flora-deep/60">
          Bouquet studio
        </p>
        <h1 className="font-display text-3xl font-semibold text-flora-deep">
          Curate every listing, Nada.
        </h1>
        <p className="text-sm text-flora-muted">
          Keep the catalog tidy, elegant, and ready for new orders.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr,1.3fr]">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-flora-deep">
              Product list
            </h2>
            <span className="admin-chip">{filteredProducts.length} shown</span>
          </div>

          <div className="sticky top-32 space-y-4">
            <div className="grid gap-3 md:grid-cols-[1.4fr,1fr,1fr]">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className={inputClass}
                placeholder="Search..."
              />
              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className={inputClass}
              >
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {getPrimaryText(category.name, category.slug)}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as FilterStatus)}
                className={inputClass}
              >
                <option value="all">All statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="hidden">Hidden</option>
              </select>
            </div>

            {loading && <Skeleton />}

            {error && <p className="text-sm text-red-700">{error}</p>}

            {!loading && filteredProducts.length === 0 && (
              <div className="rounded-lg border border-flora-deep/10 bg-white/50 p-8 text-center text-sm text-flora-muted/60">
                No products found matching your filters.
              </div>
            )}

            {!loading && filteredProducts.length > 0 && (
              <div className="grid gap-3 max-h-[calc(100vh-320px)] overflow-y-auto pr-2">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="group relative rounded-lg border border-flora-deep/10 bg-white p-4 transition hover:border-flora-deep/30 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-display text-lg font-semibold text-flora-deep">
                          {getPrimaryText(product.name, product.slug)}
                        </p>
                        <p className="font-mono text-xs text-flora-muted/60">{product.slug}</p>
                        <div className="mt-3 flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <div className={`h-1.5 w-1.5 rounded-full ${product.isPublished ? "bg-emerald-500/80" : "bg-amber-400/80"}`} />
                            <span className="text-[0.65rem] font-semibold uppercase tracking-widest text-flora-muted/80">
                              {product.isPublished ? "Published" : "Draft"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className={`h-1.5 w-1.5 rounded-full ${product.isAvailable ? "bg-flora-deep/60" : "bg-rose-400/80"}`} />
                            <span className="text-[0.65rem] font-semibold uppercase tracking-widest text-flora-muted/80">
                              {product.isAvailable ? "Available" : "Hidden"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-flora-deep">
                          {formatPrice(product.priceCents, product.currency)}
                        </p>
                        <p className="text-xs text-flora-muted/60">{product.stock} in stock</p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-end gap-3 border-t border-flora-deep/5 pt-3 opacity-0 transition-opacity group-hover:opacity-100">
                      <Link
                        href={{
                          pathname: "/admin/products/[id]",
                          params: { id: product.id },
                        }}
                        className="text-xs font-medium text-flora-deep hover:underline"
                      >
                        Edit details
                      </Link>
                      <button
                        type="button"
                        className="text-xs font-medium text-red-600 hover:text-red-700"
                        onClick={() => handleDelete(product.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="font-display text-2xl font-semibold text-flora-deep">
            New bouquet
          </h2>

          <div className="space-y-6 rounded-xl border border-flora-deep/10 bg-white p-6 md:p-8 shadow-sm">
            {/* Basic Info */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.3em] text-flora-deep/40">Basic Information</h3>
              <div className="grid gap-4">
                <div>
                  <label className={labelClass}>Name</label>
                  <div className="grid gap-2">
                    <input
                      value={form.nameEn}
                      onChange={(event) => setForm((prev) => ({ ...prev, nameEn: event.target.value }))}
                      className={inputClass}
                      placeholder="English"
                    />
                    <input
                      value={form.nameFr}
                      onChange={(event) => setForm((prev) => ({ ...prev, nameFr: event.target.value }))}
                      className={inputClass}
                      placeholder="Français"
                    />
                    <input
                      value={form.nameAr}
                      onChange={(event) => setForm((prev) => ({ ...prev, nameAr: event.target.value }))}
                      className={`${inputClass} text-right`}
                      placeholder="العربية"
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Description</label>
                  <div className="space-y-2">
                    <textarea
                      value={form.descriptionEn}
                      onChange={(event) =>
                        setForm((prev) => ({ ...prev, descriptionEn: event.target.value }))
                      }
                      className={`${inputClass} min-h-[80px]`}
                      placeholder="English description"
                    />
                    <textarea
                      value={form.descriptionFr}
                      onChange={(event) =>
                        setForm((prev) => ({ ...prev, descriptionFr: event.target.value }))
                      }
                      className={`${inputClass} min-h-[80px]`}
                      placeholder="Description française"
                    />
                    <textarea
                      value={form.descriptionAr}
                      onChange={(event) =>
                        setForm((prev) => ({ ...prev, descriptionAr: event.target.value }))
                      }
                      className={`${inputClass} min-h-[80px] text-right`}
                      placeholder="الوصف بالعربية"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="h-px w-full bg-flora-deep/5"></div>

            {/* Details */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.3em] text-flora-deep/40">Details & Inventory</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Price</label>
                  <input
                    value={form.priceCents}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, priceCents: event.target.value }))
                    }
                    className={inputClass}
                    placeholder="DZD"
                    type="number"
                    min={0}
                  />
                </div>
                <div>
                  <label className={labelClass}>Stock</label>
                  <input
                    value={form.stock}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, stock: event.target.value }))
                    }
                    className={inputClass}
                    placeholder="Units"
                    type="number"
                    min={0}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Category</label>
                <select
                  value={form.categoryId}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, categoryId: event.target.value }))
                  }
                  className={inputClass}
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {getPrimaryText(category.name, category.slug)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4">
                <div>
                  <label className={labelClass}>Color Palette</label>
                  <div className="grid gap-2">
                    <input
                      value={form.colorPaletteEn}
                      onChange={(event) =>
                        setForm((prev) => ({ ...prev, colorPaletteEn: event.target.value }))
                      }
                      className={inputClass}
                      placeholder="English (e.g. Lavender, ivory)"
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
                      placeholder="باقة ألوان بالعربية"
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Finishing</label>
                  <div className="grid gap-2">
                    <input
                      value={form.finishingEn}
                      onChange={(event) =>
                        setForm((prev) => ({ ...prev, finishingEn: event.target.value }))
                      }
                      className={inputClass}
                      placeholder="English (e.g. Satin wrap)"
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
                      placeholder="التجهيز النهائي بالعربية"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className={labelClass}>Slug (Optional)</label>
                <input
                  value={form.slug}
                  onChange={(event) => setForm((prev) => ({ ...prev, slug: event.target.value }))}
                  className={inputClass}
                  placeholder="custom-url-slug"
                />
              </div>
            </div>

            <div className="h-px w-full bg-flora-deep/5"></div>

            {/* Media */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-[0.3em] text-flora-deep/40">Imagery</h3>
                {imageFiles.length > 0 && (
                  <button
                    type="button"
                    className="text-[0.6rem] font-semibold uppercase tracking-wider text-red-600 hover:text-red-700"
                    onClick={() => {
                      setImageFiles([]);
                      setImageError(null);
                    }}
                  >
                    Clear all
                  </button>
                )}
              </div>

              <div className="relative rounded-lg border-2 border-dashed border-flora-deep/10 bg-flora-deep/5 px-6 py-8 text-center transition hover:border-flora-deep/30 hover:bg-flora-deep/10">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  onChange={(event) => {
                    const selected = Array.from(event.target.files ?? []);
                    if (selected.length > maxProductImages) {
                      setImageError(`Max ${maxProductImages} images per bouquet.`);
                    } else {
                      setImageError(null);
                    }
                    setImageFiles(selected.slice(0, maxProductImages));
                  }}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-flora-deep">
                    Drop images here or click to upload
                  </p>
                  <p className="text-xs text-flora-muted/60">
                    Up to {maxProductImages} images (PNG, JPG, WebP)
                  </p>
                </div>
              </div>

              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-4 gap-2">
                  {imagePreviews.map((url, index) => (
                    <div key={`${url}-${index}`} className="relative aspect-square overflow-hidden rounded-md bg-flora-muted/5">
                      <img
                        src={url}
                        alt={`Preview ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
              {imageError && <p className="text-xs text-red-700">{imageError}</p>}
            </div>

            <div className="h-px w-full bg-flora-deep/5"></div>

            {/* Visibility */}
            <div className="flex gap-6">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, isPublished: event.target.checked }))
                  }
                  className="accent-flora-deep"
                />
                <span className="text-sm text-flora-deep">Published</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, isAvailable: event.target.checked }))
                  }
                  className="accent-flora-deep"
                />
                <span className="text-sm text-flora-deep">Available</span>
              </label>
            </div>

            <button
              type="button"
              className="btn-primary w-full"
              onClick={handleCreate}
              disabled={creating}
            >
              {creating
                ? imageFiles && imageFiles.length > 0
                  ? "Uploading..."
                  : "Creating..."
                : "Create Bouquet"}
            </button>
            {error && <p className="text-sm text-red-700">{error}</p>}
          </div>
        </div>
      </div>
    </main>
  );
}
