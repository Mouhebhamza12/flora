"use client";

import { useRouter } from "../../../../../lib/navigation";
import { useState } from "react";

type SetupState = {
  setupToken: string;
  otpauthUrl: string;
  secret: string;
};

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [setup, setSetup] = useState<SetupState | null>(null);
  const [setupCode, setSetupCode] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage(null);

    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        twoFactorCode: twoFactorCode || undefined
      })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = Array.isArray(data?.message) ? data.message[0] : data?.message;
      setStatus("error");
      setMessage(msg ?? "Login failed.");
      return;
    }

    if (data?.setupRequired) {
      setSetup({
        setupToken: data.setupToken,
        otpauthUrl: data.otpauthUrl,
        secret: data.secret
      });
      setStatus("idle");
      return;
    }

    router.replace("/admin");
  }

  async function handleConfirm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!setup) {
      return;
    }
    setStatus("loading");
    setMessage(null);

    const res = await fetch("/api/admin/2fa/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        setupToken: setup.setupToken,
        code: setupCode
      })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = Array.isArray(data?.message) ? data.message[0] : data?.message;
      setStatus("error");
      setMessage(msg ?? "Two-factor setup failed.");
      return;
    }

    router.replace("/admin");
  }

  return (
    <main className="relative overflow-hidden text-flora-muted">
      <section className="mx-auto grid min-h-[70vh] max-w-4xl gap-6 px-6 py-16 md:grid-cols-[1.1fr,0.9fr]">
        <div className="admin-panel">
          <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/70">
            Admin login
          </p>
          <h1 className="mt-4 font-display text-3xl font-semibold text-flora-deep">
            Welcome back, Nada.
          </h1>
          <p className="mt-3 text-sm text-flora-muted/80">
            Use your admin email, password, and 2FA code to enter.
          </p>

          <form onSubmit={handleLogin} className="mt-6 grid gap-4">
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email"
              className="w-full rounded-2xl border border-flora-deep/10 bg-white/80 px-4 py-3 text-sm text-flora-muted outline-none focus:border-flora-deep/30"
              required
            />
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              className="w-full rounded-2xl border border-flora-deep/10 bg-white/80 px-4 py-3 text-sm text-flora-muted outline-none focus:border-flora-deep/30"
              required
            />
            <input
              type="text"
              inputMode="numeric"
              value={twoFactorCode}
              onChange={(event) => setTwoFactorCode(event.target.value)}
              placeholder="2FA code"
              className="w-full rounded-2xl border border-flora-deep/10 bg-white/80 px-4 py-3 text-sm text-flora-muted outline-none focus:border-flora-deep/30"
            />
            <button type="submit" className="btn-primary w-full" disabled={status === "loading"}>
              {status === "loading" ? "Signing in..." : "Sign in"}
            </button>
            {message && <p className="text-sm text-red-700">{message}</p>}
          </form>
        </div>

        <div className="admin-panel">
          <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/70">
            Two-factor setup
          </p>
          <h2 className="mt-4 font-display text-2xl font-semibold text-flora-deep">
            Secure Nada's access.
          </h2>
          <p className="mt-3 text-sm text-flora-muted/80">
            Enter the secret key below in your authenticator app, then confirm
            the 6-digit code. You only do this once.
          </p>

          {setup ? (
            <div className="mt-6 grid gap-4 text-sm text-flora-muted/80">
              <div className="rounded-2xl border border-flora-deep/10 bg-white/70 px-4 py-3">
                <div className="text-xs font-semibold uppercase tracking-[0.35em] text-flora-deep/70">
                  Secret key
                </div>
                <div className="mt-2 break-all font-mono text-xs text-flora-deep">
                  {setup.secret}
                </div>
              </div>
              <div className="rounded-2xl border border-flora-deep/10 bg-white/70 px-4 py-3">
                <div className="text-xs font-semibold uppercase tracking-[0.35em] text-flora-deep/70">
                  OTPAuth URL
                </div>
                <div className="mt-2 break-all font-mono text-xs text-flora-deep">
                  {setup.otpauthUrl}
                </div>
              </div>

              <form onSubmit={handleConfirm} className="grid gap-3">
                <input
                  type="text"
                  inputMode="numeric"
                  value={setupCode}
                  onChange={(event) => setSetupCode(event.target.value)}
                  placeholder="Enter 6-digit code"
                  className="w-full rounded-2xl border border-flora-deep/10 bg-white/80 px-4 py-3 text-sm text-flora-muted outline-none focus:border-flora-deep/30"
                  required
                />
                <button
                  type="submit"
                  className="btn-secondary w-full"
                  disabled={status === "loading"}
                >
                  {status === "loading" ? "Confirming..." : "Confirm 2FA"}
                </button>
              </form>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-flora-deep/10 bg-white/70 px-4 py-6 text-center text-sm text-flora-muted/70">
              Log in to generate your setup code.
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
