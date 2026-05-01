"use client";

import Link from "next/link";
import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

type LanguageCode = "en" | "fr" | "ar";

const languageOptions: Array<{
  code: LanguageCode;
  label: string;
  shortLabel: string;
}> = [
  { code: "fr", label: "Français", shortLabel: "FR" },
  { code: "en", label: "English", shortLabel: "EN" },
  { code: "ar", label: "العربية", shortLabel: "AR" },
];

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function stripLocalePrefix(pathname: string) {
  const stripped = pathname.replace(/^\/(en|fr|ar)(?=\/|$)/, "");
  return stripped.length === 0 ? "/" : stripped;
}

export default function LanguageSwitcher({
  tone = "dark",
}: {
  tone?: "light" | "dark";
}) {
  const locale = useLocale() as LanguageCode;
  const pathname = usePathname() ?? "/";
  const [queryString, setQueryString] = useState("");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const currentLanguage =
    languageOptions.find((lang) => lang.code === locale) ?? languageOptions[0];

  const pathnameWithoutLocale = useMemo(
    () => stripLocalePrefix(pathname || "/"),
    [pathname],
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    setQueryString(window.location.search ?? "");
  }, [pathname]);

  const base =
    tone === "light"
      ? "border-white/25 bg-white/10 text-white/95 backdrop-blur hover:bg-white/15"
      : "border-rose-deep/15 bg-white/70 text-rose-earth backdrop-blur hover:bg-white/90";

  const menu =
    "border-rose-deep/10 bg-white/95 text-rose-earth shadow-[0_18px_60px_rgba(89,73,65,0.18)] backdrop-blur-xl";

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const root = rootRef.current;
      if (!root) return;
      if (!root.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown, {
      passive: true,
    });

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [locale, pathname, queryString]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-medium tracking-wide transition-all duration-200 ${base}`}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <GlobeIcon className="h-4 w-4" />
        <span className="hidden sm:inline font-semibold">
          {currentLanguage.shortLabel}
        </span>
        <ChevronIcon
          className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open ? (
        <div
          role="listbox"
          className={`absolute right-0 mt-3 min-w-[11rem] overflow-hidden rounded-2xl border p-2 ${menu}`}
        >
          {languageOptions.map((option) => {
            const nextPath =
              option.code === "en"
                ? `${pathnameWithoutLocale}${queryString}`
                : `/${option.code}${pathnameWithoutLocale}${queryString}`;

            return (
              <Link
                key={option.code}
                href={nextPath}
                role="option"
                aria-selected={locale === option.code}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm transition-all duration-150 ${
                  locale === option.code
                    ? "bg-rose-blush/60 font-medium text-rose-deep shadow-sm"
                    : "text-rose-earth hover:bg-rose-blush/25"
                }`}
                onClick={() => setOpen(false)}
              >
                <span className="text-xs font-semibold uppercase tracking-[0.32em] text-rose-earth/80">
                  {option.shortLabel}
                </span>
                <span className="flex-1">{option.label}</span>
                {locale === option.code ? (
                  <span className="text-rose-deep" aria-hidden="true">
                    ✓
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
