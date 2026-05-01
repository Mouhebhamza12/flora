"use client";

import { Link, usePathname } from "../../lib/navigation";

const navItems = [
  { href: "/admin", label: "Atelier board" },
  { href: "/admin/orders", label: "Orders flow" },
  { href: "/admin/custom-requests", label: "Custom requests" },
  { href: "/admin/products", label: "Bouquets" },
  { href: "/admin/categories", label: "Collections" },
  { href: "/admin/pages", label: "Pages" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/profile", label: "Profile & security" }
] as const;

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="admin-rail sticky top-28">
      <div className="flex items-center justify-between pb-4">
        <div>
          <p className="text-[0.6rem] font-semibold uppercase tracking-[0.5em] text-flora-deep/60">
            Nada&apos;s tools
          </p>
          <p className="mt-2 text-sm text-flora-muted/90">Move fast, stay elegant.</p>
        </div>
        <span className="admin-chip">Live</span>
      </div>
      <nav className="grid gap-2">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-[22px_14px_24px_16px] px-4 py-3 text-sm font-semibold transition ${isActive
                ? "bg-flora-deep text-flora-soft shadow-glow"
                : "text-flora-deep hover:bg-flora-deep/10"
                }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-6 rounded-[22px_14px_24px_16px] border border-flora-deep/10 bg-white/70 px-4 py-4 text-xs text-flora-muted/90">
        2FA keeps Nada&apos;s desk locked. You&apos;ll only confirm it when you sign in.
      </div>
    </aside>
  );
}
