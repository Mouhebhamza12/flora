"use client";

import { motion } from "framer-motion";
import { Link } from "../../lib/navigation";
import { useTranslations } from "next-intl";
import LanguageSwitcher from "../LanguageSwitcher";
import signatureLogo from "../../app/assets/images/florasignature.png";

export default function HomeNavbar({ isScrolled }: { isScrolled: boolean }) {
  const t = useTranslations('Navigation');

  const navLinks = [
    { type: "hash", key: "about", href: "#about" },
    { type: "route", key: "bouquets", href: "/shop" },
    { type: "route", key: "custom", href: "/custom" },
    { type: "hash", key: "contact", href: "#contact" },
  ] as const;

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-40 transition-all ${isScrolled
        ? "border-b border-flora-deep/10 bg-white/70 shadow-sm backdrop-blur-xl"
        : "border-b border-white/10 bg-transparent"
        }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <motion.div layoutId="flora-logo" className="shrink-0">
          <Link
            href="/"
            className="group flex items-center transition-transform hover:scale-105"
          >
            <div
              className={`h-12 w-32 transition-colors ${isScrolled ? "bg-flora-deep" : "bg-white"
                }`}
              style={{
                maskImage: `url(${signatureLogo.src})`,
                maskSize: 'contain',
                maskRepeat: 'no-repeat',
                maskPosition: 'center',
                WebkitMaskImage: `url(${signatureLogo.src})`,
                WebkitMaskSize: 'contain',
                WebkitMaskRepeat: 'no-repeat',
                WebkitMaskPosition: 'center',
              }}
              role="img"
              aria-label="Flora Signature"
            />
          </Link>
        </motion.div>

        <nav className="hidden items-center gap-8 text-[0.65rem] font-semibold uppercase tracking-[0.3em] md:flex">
          {navLinks.map((item) =>
            item.type === "hash" ? (
              <a
                key={item.key}
                href={item.href}
                className={`transition ${isScrolled
                  ? "text-flora-muted/80 hover:text-flora-deep"
                  : "text-white/80 hover:text-white"
                  }`}
              >
                {t(item.key)}
              </a>
            ) : (
              <Link
                key={item.key}
                href={item.href}
                prefetch
                className={`transition ${isScrolled
                  ? "text-flora-muted/80 hover:text-flora-deep"
                  : "text-white/80 hover:text-white"
                  }`}
              >
                {t(item.key)}
              </Link>
            )
          )}
        </nav>

        <LanguageSwitcher tone={isScrolled ? "dark" : "light"} />
      </div>
    </header>
  );
}
