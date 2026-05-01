"use client";

import { useRouter } from "../../lib/navigation";
import { useEffect, useState } from "react";
import { adminLogout } from "../../lib/admin-api";

const IDLE_LIMIT_MS = 20 * 60 * 1000;
const IDLE_CHECK_MS = 30 * 1000;
const ACTIVITY_KEY = "admin_last_activity";

export default function AdminGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const now = Date.now();
    if (!localStorage.getItem(ACTIVITY_KEY)) {
      localStorage.setItem(ACTIVITY_KEY, String(now));
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    let lastRecorded = 0;

    const markActivity = () => {
      const now = Date.now();
      if (now - lastRecorded < 10000) return;
      lastRecorded = now;
      localStorage.setItem(ACTIVITY_KEY, String(now));
    };

    const checkIdle = async () => {
      const last = Number(localStorage.getItem(ACTIVITY_KEY) ?? 0);
      if (!last) return;
      if (Date.now() - last > IDLE_LIMIT_MS) {
        await adminLogout();
        router.replace("/admin/access");
      }
    };

    const events = ["click", "keydown", "mousemove", "scroll", "touchstart"];
    events.forEach((event) => window.addEventListener(event, markActivity));
    const interval = window.setInterval(checkIdle, IDLE_CHECK_MS);

    return () => {
      events.forEach((event) => window.removeEventListener(event, markActivity));
      window.clearInterval(interval);
    };
  }, [ready, router]);

  if (!ready) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16 text-sm text-flora-muted/70">
        Checking Nada&apos;s session...
      </div>
    );
  }

  return <>{children}</>;
}
