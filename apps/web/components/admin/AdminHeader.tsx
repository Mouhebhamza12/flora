"use client";

import { Link, useRouter } from "../../lib/navigation";
import { adminLogout } from "../../lib/admin-api";

export default function AdminHeader() {
  const router = useRouter();

  async function handleLogout() {
    await adminLogout();
    router.replace("/admin/access");
  }

  return (
    <header className="sticky top-0 z-20 border-b border-flora-deep/10 bg-white/60 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <div className="flex flex-col">
          <span className="text-[0.55rem] font-semibold uppercase tracking-[0.55em] text-flora-deep/60">
            Flora atelier
          </span>
          <Link
            href="/admin"
            className="font-display text-2xl font-semibold text-flora-deep"
          >
            Nada&apos;s control room
          </Link>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/profile" className="admin-link btn-ripple">
            Profile
          </Link>
          <Link href="/" className="admin-link btn-ripple">
            Storefront
          </Link>
          <button type="button" className="btn-primary btn-ripple" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
