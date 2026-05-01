import { createLocalizedPathnamesNavigation } from "next-intl/navigation";

export const locales = ["en", "fr", "ar"] as const;
export const defaultLocale = "en" as const;

// Create locale-aware navigation helpers
export const { Link, redirect, usePathname, useRouter } =
  createLocalizedPathnamesNavigation({
    locales,
    localePrefix: "as-needed",
    pathnames: {
      "/": "/",
      "/shop": "/shop",
      "/custom": "/custom",
      "/checkout": "/checkout",
      "/categories": "/categories",
      "/best-sellers": "/best-sellers",
      "/access-denied": "/access-denied",
      "/terms": "/terms",
      "/privacy": "/privacy",
      "/shop/[slug]": "/shop/[slug]",
      "/order/[slug]": "/order/[slug]",
      "/admin": "/admin",
      "/admin/access": "/admin/access",
      "/admin/login": "/admin/login",
      "/admin/orders": "/admin/orders",
      "/admin/orders/[id]": "/admin/orders/[id]",
      "/admin/custom-requests": "/admin/custom-requests",
      "/admin/customers": "/admin/customers",
      "/admin/products": "/admin/products",
      "/admin/products/[id]": "/admin/products/[id]",
      "/admin/categories": "/admin/categories",
      "/admin/pages": "/admin/pages",
      "/admin/settings": "/admin/settings",
      "/admin/profile": "/admin/profile",
    },
  });
