"use client";

import { useEffect, useState } from "react";
import { adminFetch } from "../../../../../lib/admin-api";
import type { Category } from "../../../../../lib/types";

type LocalizedInput = { en?: string; fr?: string; ar?: string };

const inputClass =
  "admin-surface w-full text-sm text-flora-muted outline-none focus:border-flora-deep/40";

const getPrimaryText = (value?: LocalizedInput, fallback = "") =>
  value?.en || value?.fr || value?.ar || fallback;

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Category | null>(null);

  const [form, setForm] = useState({
    nameEn: "",
    nameFr: "",
    nameAr: "",
    descriptionEn: "",
    descriptionFr: "",
    descriptionAr: "",
    slug: "",
    sortOrder: "0",
    isActive: true
  });

  const [editForm, setEditForm] = useState({
    nameEn: "",
    nameFr: "",
    nameAr: "",
    descriptionEn: "",
    descriptionFr: "",
    descriptionAr: "",
    slug: "",
    sortOrder: "0",
    isActive: true
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    adminFetch<Category[]>("admin/categories")
      .then((data) => {
        if (cancelled) return;
        setCategories(data);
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
        slug: form.slug || undefined,
        sortOrder: Number(form.sortOrder || 0),
        isActive: form.isActive
      };

      const created = await adminFetch<Category>("admin/categories", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      setCategories((prev) => [...prev, created]);
      setForm((prev) => ({
        ...prev,
        nameEn: "",
        nameFr: "",
        nameAr: "",
        descriptionEn: "",
        descriptionFr: "",
        descriptionAr: "",
        slug: "",
        sortOrder: "0"
      }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCreating(false);
    }
  }

  function startEdit(category: Category) {
    setEditing(category);
    setEditForm({
      nameEn: category.name?.en ?? "",
      nameFr: category.name?.fr ?? "",
      nameAr: category.name?.ar ?? "",
      descriptionEn: category.description?.en ?? "",
      descriptionFr: category.description?.fr ?? "",
      descriptionAr: category.description?.ar ?? "",
      slug: category.slug ?? "",
      sortOrder: String(category.sortOrder ?? 0),
      isActive: category.isActive ?? true
    });
  }

  async function handleUpdate() {
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: buildLocalized({
          en: editForm.nameEn,
          fr: editForm.nameFr,
          ar: editForm.nameAr
        }),
        description: buildLocalized({
          en: editForm.descriptionEn,
          fr: editForm.descriptionFr,
          ar: editForm.descriptionAr
        }),
        slug: editForm.slug || undefined,
        sortOrder: Number(editForm.sortOrder || 0),
        isActive: editForm.isActive
      };

      const updated = await adminFetch<Category>(`admin/categories/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload)
      });
      setCategories((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setEditing(updated);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this category?")) return;
    try {
      await adminFetch(`admin/categories/${id}`, { method: "DELETE" });
      setCategories((prev) => prev.filter((item) => item.id !== id));
      if (editing?.id === id) {
        setEditing(null);
      }
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <main className="space-y-8">
      <div className="flex flex-col gap-3">
        <p className="text-[0.6rem] font-semibold uppercase tracking-[0.55em] text-flora-deep/60">
          Collections
        </p>
        <h1 className="font-display text-3xl font-semibold text-flora-deep">
          Organize the storefront for Nada.
        </h1>
        <p className="text-sm text-flora-muted/70">
          Create, sort, and keep categories clean for customers.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr,0.9fr]">
        <div className="admin-panel space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-flora-deep">
              Category list
            </h2>
            <span className="admin-chip">{categories.length} total</span>
          </div>
          {loading && <p className="text-sm text-flora-muted/70">Loading categories...</p>}
          {error && <p className="text-sm text-red-700">{error}</p>}
          {!loading && categories.length === 0 && (
            <p className="text-sm text-flora-muted/70">No categories yet.</p>
          )}
          {!loading && categories.length > 0 && (
            <div className="grid gap-3">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="admin-surface flex flex-wrap items-center justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-flora-deep">
                      {getPrimaryText(category.name, category.slug)}
                    </p>
                    <p className="text-xs text-flora-muted/70">{category.slug}</p>
                    <p className="mt-1 text-xs text-flora-muted/70">
                      Sort: {category.sortOrder ?? 0} - {category.isActive ? "Active" : "Hidden"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => startEdit(category)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => handleDelete(category.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-6">
          <div className="admin-panel space-y-4">
            <h2 className="font-display text-2xl font-semibold text-flora-deep">
              New category
            </h2>
            <div className="grid gap-3">
              <input
                value={form.nameEn}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, nameEn: event.target.value }))
                }
                className={inputClass}
                placeholder="Name (EN)"
              />
              <input
                value={form.nameFr}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, nameFr: event.target.value }))
                }
                className={inputClass}
                placeholder="Name (FR)"
              />
              <input
                value={form.nameAr}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, nameAr: event.target.value }))
                }
                className={inputClass}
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
                className={`${inputClass} min-h-[100px]`}
                placeholder="Description (AR)"
              />
              <input
                value={form.slug}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, slug: event.target.value }))
                }
                className={inputClass}
                placeholder="Slug (optional)"
              />
              <input
                value={form.sortOrder}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, sortOrder: event.target.value }))
                }
                className={inputClass}
                placeholder="Sort order"
                type="number"
                min={0}
              />
              <label className="flex items-center gap-2 text-sm text-flora-muted/80">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, isActive: event.target.checked }))
                  }
                />
                Active
              </label>
              <button
                type="button"
                className="btn-primary w-full"
                onClick={handleCreate}
                disabled={creating}
              >
                {creating ? "Creating..." : "Create category"}
              </button>
            </div>
          </div>

          <div className="admin-panel space-y-4">
            <h2 className="font-display text-2xl font-semibold text-flora-deep">
              Edit category
            </h2>
            {editing ? (
              <div className="grid gap-3">
                <input
                  value={editForm.nameEn}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, nameEn: event.target.value }))
                  }
                  className={inputClass}
                  placeholder="Name (EN)"
                />
                <input
                  value={editForm.nameFr}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, nameFr: event.target.value }))
                  }
                  className={inputClass}
                  placeholder="Name (FR)"
                />
                <input
                  value={editForm.nameAr}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, nameAr: event.target.value }))
                  }
                  className={inputClass}
                  placeholder="Name (AR)"
                />
                <textarea
                  value={editForm.descriptionEn}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, descriptionEn: event.target.value }))
                  }
                  className={`${inputClass} min-h-[100px]`}
                  placeholder="Description (EN)"
                />
                <textarea
                  value={editForm.descriptionFr}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, descriptionFr: event.target.value }))
                  }
                  className={`${inputClass} min-h-[100px]`}
                  placeholder="Description (FR)"
                />
                <textarea
                  value={editForm.descriptionAr}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, descriptionAr: event.target.value }))
                  }
                  className={`${inputClass} min-h-[100px]`}
                  placeholder="Description (AR)"
                />
                <input
                  value={editForm.slug}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, slug: event.target.value }))
                  }
                  className={inputClass}
                  placeholder="Slug (optional)"
                />
                <input
                  value={editForm.sortOrder}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, sortOrder: event.target.value }))
                  }
                  className={inputClass}
                  placeholder="Sort order"
                  type="number"
                  min={0}
                />
                <label className="flex items-center gap-2 text-sm text-flora-muted/80">
                  <input
                    type="checkbox"
                    checked={editForm.isActive}
                    onChange={(event) =>
                      setEditForm((prev) => ({ ...prev, isActive: event.target.checked }))
                    }
                  />
                  Active
                </label>
                <button
                  type="button"
                  className="btn-secondary w-full"
                  onClick={handleUpdate}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            ) : (
              <p className="text-sm text-flora-muted/70">
                Select a category from the list to edit.
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
