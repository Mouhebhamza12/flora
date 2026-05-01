"use client";

import { useRouter } from "../../../../../lib/navigation";
import { useState } from "react";

export default function AdminAccessPage() {
  const router = useRouter();
  const [key, setKey] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "loading">("idle");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");

    const res = await fetch("/api/admin/access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key })
    });

    if (!res.ok) {
      setStatus("error");
      return;
    }

    router.replace("/admin/login");
  }

  return (
    <main className="relative overflow-hidden text-flora-muted">
      <section className="mx-auto flex min-h-[60vh] max-w-lg flex-col justify-center px-6 py-16">
        <div className="admin-panel">
          <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/70">
            Admin access
          </p>
          <h1 className="mt-4 font-display text-3xl font-semibold text-flora-deep">
            Enter Nada's access key.
          </h1>
          <p className="mt-3 text-sm text-flora-muted/80">
            This entry is restricted to authorized administrators.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
            <input
              type="password"
              value={key}
              onChange={(event) => setKey(event.target.value)}
              placeholder="Access key"
              className="w-full rounded-2xl border border-flora-deep/10 bg-white/80 px-4 py-3 text-sm text-flora-muted outline-none focus:border-flora-deep/30"
              required
            />
            <button type="submit" className="btn-primary w-full" disabled={status === "loading"}>
              {status === "loading" ? "Checking..." : "Continue"}
            </button>
            {status === "error" && (
              <p className="text-sm text-red-700">Access key is invalid.</p>
            )}
          </form>
        </div>
      </section>
    </main>
  );
}
