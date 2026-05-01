"use client";

import { useEffect, useState } from "react";
import { adminFetch } from "../../../../../lib/admin-api";
import type { AdminPage, PageStatus } from "../../../../../lib/admin-types";

type LocalizedInput = { en?: string; fr?: string; ar?: string };

const inputClass =
  "admin-surface w-full text-sm text-flora-muted outline-none focus:border-flora-deep/40";

const statusOptions: PageStatus[] = ["DRAFT", "PUBLISHED"];

export default function AdminPagesPage() {
  const [pages, setPages] = useState<AdminPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<AdminPage | null>(null);

  const [form, setForm] = useState({
    slug: "",
    titleEn: "",
    titleFr: "",
    titleAr: "",
    contentEn: "",
    contentFr: "",
    contentAr: "",
    status: "DRAFT" as PageStatus
  });

  const [editForm, setEditForm] = useState({
    slug: "",
    titleEn: "",
    titleFr: "",
    titleAr: "",
    contentEn: "",
    contentFr: "",
    contentAr: "",
    status: "DRAFT" as PageStatus
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    adminFetch<AdminPage[]>("admin/pages")
      .then((data) => {
        if (cancelled) return;
        setPages(data);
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
        slug: form.slug,
        title: buildLocalized({
          en: form.titleEn,
          fr: form.titleFr,
          ar: form.titleAr
        }),
        content: buildLocalized({
          en: form.contentEn,
          fr: form.contentFr,
          ar: form.contentAr
        }),
        status: form.status
      };
      const created = await adminFetch<AdminPage>("admin/pages", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      setPages((prev) => [...prev, created]);
      setForm((prev) => ({
        ...prev,
        slug: "",
        titleEn: "",
        titleFr: "",
        titleAr: "",
        contentEn: "",
        contentFr: "",
        contentAr: "",
        status: "DRAFT"
      }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCreating(false);
    }
  }

  function startEdit(page: AdminPage) {
    setEditing(page);
    setEditForm({
      slug: page.slug,
      titleEn: page.title?.en ?? "",
      titleFr: page.title?.fr ?? "",
      titleAr: page.title?.ar ?? "",
      contentEn: page.content?.en ?? "",
      contentFr: page.content?.fr ?? "",
      contentAr: page.content?.ar ?? "",
      status: page.status
    });
  }

  async function handleUpdate() {
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const payload = {
        slug: editForm.slug,
        title: buildLocalized({
          en: editForm.titleEn,
          fr: editForm.titleFr,
          ar: editForm.titleAr
        }),
        content: buildLocalized({
          en: editForm.contentEn,
          fr: editForm.contentFr,
          ar: editForm.contentAr
        }),
        status: editForm.status
      };
      const updated = await adminFetch<AdminPage>(`admin/pages/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload)
      });
      setPages((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setEditing(updated);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this page?")) return;
    try {
      await adminFetch(`admin/pages/${id}`, { method: "DELETE" });
      setPages((prev) => prev.filter((page) => page.id !== id));
      if (editing?.id === id) {
        setEditing(null);
      }
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <main className="space-y-8">
      <div>
        <p className="text-[0.6rem] font-semibold uppercase tracking-[0.55em] text-flora-deep/60">
          Pages
        </p>
        <h1 className="font-display text-3xl font-semibold text-flora-deep">
          Shape the story pages, Nada.
        </h1>
        <p className="text-sm text-flora-muted/70">
          Update About, FAQ, and policy text in every language.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr,0.9fr]">
        <div className="admin-panel space-y-4">
          <h2 className="font-display text-2xl font-semibold text-flora-deep">Pages list</h2>
          {loading && <p className="text-sm text-flora-muted/70">Loading pages...</p>}
          {error && <p className="text-sm text-red-700">{error}</p>}
          {!loading && pages.length === 0 && (
            <p className="text-sm text-flora-muted/70">No pages yet.</p>
          )}
          {!loading && pages.length > 0 && (
            <div className="grid gap-3">
              {pages.map((page) => (
                <div
                  key={page.id}
                  className="admin-surface flex flex-wrap items-center justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-flora-deep">{page.slug}</p>
                    <p className="text-xs text-flora-muted/70">
                      {page.status} - {page.title?.en ?? page.title?.fr ?? ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => startEdit(page)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => handleDelete(page.id)}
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
            <h2 className="font-display text-2xl font-semibold text-flora-deep">New page</h2>
            <div className="grid gap-3">
              <input
                value={form.slug}
                onChange={(event) => setForm((prev) => ({ ...prev, slug: event.target.value }))}
                className={inputClass}
                placeholder="Slug (required)"
              />
              <select
                value={form.status}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, status: event.target.value as PageStatus }))
                }
                className={inputClass}
              >
                {statusOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <input
                value={form.titleEn}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, titleEn: event.target.value }))
                }
                className={inputClass}
                placeholder="Title (EN)"
              />
              <input
                value={form.titleFr}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, titleFr: event.target.value }))
                }
                className={inputClass}
                placeholder="Title (FR)"
              />
              <input
                value={form.titleAr}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, titleAr: event.target.value }))
                }
                className={inputClass}
                placeholder="Title (AR)"
              />
              <textarea
                value={form.contentEn}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, contentEn: event.target.value }))
                }
                className={`${inputClass} min-h-[120px]`}
                placeholder="Content (EN)"
              />
              <textarea
                value={form.contentFr}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, contentFr: event.target.value }))
                }
                className={`${inputClass} min-h-[120px]`}
                placeholder="Content (FR)"
              />
              <textarea
                value={form.contentAr}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, contentAr: event.target.value }))
                }
                className={`${inputClass} min-h-[120px]`}
                placeholder="Content (AR)"
              />
              <button
                type="button"
                className="btn-primary w-full"
                onClick={handleCreate}
                disabled={creating}
              >
                {creating ? "Creating..." : "Create page"}
              </button>
            </div>
          </div>

          <div className="admin-panel space-y-4">
            <h2 className="font-display text-2xl font-semibold text-flora-deep">Edit page</h2>
            {editing ? (
              <div className="grid gap-3">
                <input
                  value={editForm.slug}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, slug: event.target.value }))
                  }
                  className={inputClass}
                  placeholder="Slug"
                />
                <select
                  value={editForm.status}
                  onChange={(event) =>
                    setEditForm((prev) => ({
                      ...prev,
                      status: event.target.value as PageStatus
                    }))
                  }
                  className={inputClass}
                >
                  {statusOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <input
                  value={editForm.titleEn}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, titleEn: event.target.value }))
                  }
                  className={inputClass}
                  placeholder="Title (EN)"
                />
                <input
                  value={editForm.titleFr}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, titleFr: event.target.value }))
                  }
                  className={inputClass}
                  placeholder="Title (FR)"
                />
                <input
                  value={editForm.titleAr}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, titleAr: event.target.value }))
                  }
                  className={inputClass}
                  placeholder="Title (AR)"
                />
                <textarea
                  value={editForm.contentEn}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, contentEn: event.target.value }))
                  }
                  className={`${inputClass} min-h-[120px]`}
                  placeholder="Content (EN)"
                />
                <textarea
                  value={editForm.contentFr}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, contentFr: event.target.value }))
                  }
                  className={`${inputClass} min-h-[120px]`}
                  placeholder="Content (FR)"
                />
                <textarea
                  value={editForm.contentAr}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, contentAr: event.target.value }))
                  }
                  className={`${inputClass} min-h-[120px]`}
                  placeholder="Content (AR)"
                />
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
              <p className="text-sm text-flora-muted/70">Select a page to edit.</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
