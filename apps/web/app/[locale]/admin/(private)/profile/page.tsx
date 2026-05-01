"use client";

import { useEffect, useState } from "react";
import { adminFetch } from "../../../../../lib/admin-api";
import type { AdminProfile, AuditLog } from "../../../../../lib/admin-types";

const inputClass =
  "admin-surface w-full text-sm text-flora-muted outline-none focus:border-flora-deep/40";

const actionLabels: Record<string, string> = {
  "auth.login.success": "Login success",
  "auth.login.failed": "Login failed",
  "auth.2fa.failed": "2FA failed"
};

export default function AdminProfilePage() {
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: ""
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    Promise.all([
      adminFetch<AdminProfile>("admin/profile"),
      adminFetch<AuditLog[]>("admin/audit/logins?limit=12")
    ])
      .then(([profileData, logsData]) => {
        if (cancelled) return;
        setProfile(profileData);
        setLogs(logsData ?? []);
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

  async function handleChangePassword() {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await adminFetch("admin/profile/password", {
        method: "PATCH",
        body: JSON.stringify({
          currentPassword: form.currentPassword,
          newPassword: form.newPassword
        })
      });
      setForm({ currentPassword: "", newPassword: "" });
      setMessage("Password updated.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="space-y-8">
      <div>
        <p className="text-[0.6rem] font-semibold uppercase tracking-[0.55em] text-flora-deep/60">
          Profile and security
        </p>
        <h1 className="font-display text-3xl font-semibold text-flora-deep">
          Keep Nada's access locked.
        </h1>
        <p className="text-sm text-flora-muted/70">
          Review profile details, update your password, and confirm 2FA status.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr,0.9fr]">
        <div className="admin-panel space-y-4">
          <h2 className="font-display text-2xl font-semibold text-flora-deep">Profile</h2>
          {loading && <p className="text-sm text-flora-muted/70">Loading profile...</p>}
          {error && <p className="text-sm text-red-700">{error}</p>}
          {profile && (
            <div className="grid gap-3 text-sm text-flora-muted/80">
              <div className="flex items-center justify-between">
                <span>Name</span>
                <span className="font-semibold text-flora-deep">{profile.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Email</span>
                <span className="font-semibold text-flora-deep">{profile.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Role</span>
                <span className="font-semibold text-flora-deep">{profile.role}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>2FA</span>
                <span className="font-semibold text-flora-deep">
                  {profile.twoFactorEnabled ? "Enabled" : "Not enabled"}
                </span>
              </div>
              <div className="admin-surface">
                <p className="text-xs text-flora-muted/70">
                  Session auto-logout is active after 20 minutes of inactivity.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="admin-panel space-y-4">
          <h2 className="font-display text-2xl font-semibold text-flora-deep">
            Change password
          </h2>
          <div className="grid gap-3">
            <input
              type="password"
              value={form.currentPassword}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, currentPassword: event.target.value }))
              }
              className={inputClass}
              placeholder="Current password"
            />
            <input
              type="password"
              value={form.newPassword}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, newPassword: event.target.value }))
              }
              className={inputClass}
              placeholder="New password"
            />
            <button
              type="button"
              className="btn-primary w-full"
              onClick={handleChangePassword}
              disabled={saving}
            >
              {saving ? "Saving..." : "Update password"}
            </button>
            {message && <p className="text-sm text-flora-muted/70">{message}</p>}
          </div>
        </div>
      </div>

      <div className="admin-panel space-y-4">
        <h2 className="font-display text-2xl font-semibold text-flora-deep">
          Recent sign-ins
        </h2>
        {loading && <p className="text-sm text-flora-muted/70">Loading history...</p>}
        {!loading && logs.length === 0 && (
          <p className="text-sm text-flora-muted/70">No login history yet.</p>
        )}
        {logs.length > 0 && (
          <div className="grid gap-3">
            {logs.map((log) => (
              <div key={log.id} className="admin-surface text-sm text-flora-muted/80">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-flora-deep">
                    {actionLabels[log.action] ?? log.action}
                  </span>
                  <span className="text-xs text-flora-muted/60">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-flora-muted/70">IP: {log.ipAddress ?? "-"}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
