"use client";

import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "framer-motion";
import Image from "next/image";
import { Link } from "../lib/navigation";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import bg from "../app/assets/images/bg.png";
import p1 from "../app/assets/images/p1.png";
import p2 from "../app/assets/images/p2.png";
import p3 from "../app/assets/images/p3.png";
import { useCartCount } from "../hooks/useCart";
import { getSettings } from "../lib/api";
import { getPublicImageUrl } from "../lib/images";
import { getLocalizedText } from "../lib/localized";
import type { Category, Product, Settings } from "../lib/types";

type IconProps = { className?: string };

type LanguageOption = {
  code: "EN" | "FR" | "AR";
  label: string;
};

type HomeContentProps = {
  categories?: Category[];
  products?: Product[];
};

const languages: LanguageOption[] = [
  { code: "FR", label: "FR" },
  { code: "EN", label: "EN" },
  { code: "AR", label: "AR" },
];

const navLinks = [
  { label: "Shop", href: "#shop" },
  { label: "Custom Order", href: "#custom" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

const trustItems = [
  { label: "Cash on Delivery", icon: IconCheck },
  { label: "ZR Express Delivery (1–3 days)", icon: IconTruck },
  { label: "Custom Orders Available", icon: IconRibbon },
  { label: "Premium Finishing", icon: IconHeart },
];

const heroShots = [
  { src: p1, alt: "Ivory rose bouquet with satin ribbon" },
  { src: p2, alt: "Soft lilac bouquet with layered texture" },
  { src: p3, alt: "Blush floral arrangement with pearl accents" },
];

const customGallery = [heroShots[1], heroShots[2], heroShots[0]];

const fallbackCategories = [
  {
    title: "Wedding Bouquets",
    description: "Signature bridal silhouettes with couture finishing.",
    gradient: "linear-gradient(140deg, #ede2f4 0%, #d8c6e6 100%)",
  },
  {
    title: "Engagement / Henna",
    description: "Soft tones and luxurious textures for celebrations.",
    gradient: "linear-gradient(140deg, #f1e6f6 0%, #e2d0f0 100%)",
  },
  {
    title: "Gifts",
    description: "Petite arrangements designed for meaningful moments.",
    gradient: "linear-gradient(140deg, #f7effc 0%, #e7d6f5 100%)",
  },
  {
    title: "Table + Decor",
    description: "Statement pieces for receptions and dinner tables.",
    gradient: "linear-gradient(140deg, #efe7f7 0%, #dac8ee 100%)",
  },
  {
    title: "Custom Designs",
    description: "Personalized palettes, textures, and scale.",
    gradient: "linear-gradient(140deg, #f4ecfb 0%, #ddc8ef 100%)",
  },
  {
    title: "New Arrivals",
    description: "Fresh seasonal edits curated weekly.",
    gradient: "linear-gradient(140deg, #f7effc 0%, #e4d3f4 100%)",
  },
];

const fallbackProducts = [
  {
    name: "Lumiere Pearl",
    slug: "lumiere-pearl",
    priceCents: 3000,
    tag: "Best seller",
    tone: "#e3d4f2",
  },
  {
    name: "Amour Éternel",
    slug: "amour-eternel",
    priceCents: 3000,
    tag: "New",
    tone: "#e8d9f4",
  },
  {
    name: "Soft Reverie",
    slug: "soft-reverie",
    priceCents: 3000,
    tag: "Best seller",
    tone: "#ddd0ef",
  },
  {
    name: "Rose Atelier",
    slug: "rose-atelier",
    priceCents: 3000,
    tag: "Limited",
    tone: "#d9c7eb",
  },
  {
    name: "Moonlit Silk",
    slug: "moonlit-silk",
    priceCents: 3000,
    tag: "New",
    tone: "#eadcf6",
  },
  {
    name: "Fleur Royale",
    slug: "fleur-royale",
    priceCents: 3000,
    tag: "Best seller",
    tone: "#d6c3ea",
  },
  {
    name: "Lavande Muse",
    slug: "lavande-muse",
    priceCents: 3000,
    tag: "New",
    tone: "#e6d7f3",
  },
  {
    name: "Noor Blush",
    slug: "noor-blush",
    priceCents: 3000,
    tag: "Best seller",
    tone: "#dbc8ef",
  },
];

const categoryGradients = [
  "linear-gradient(140deg, #ede2f4 0%, #d8c6e6 100%)",
  "linear-gradient(140deg, #f1e6f6 0%, #e2d0f0 100%)",
  "linear-gradient(140deg, #f7effc 0%, #e7d6f5 100%)",
  "linear-gradient(140deg, #efe7f7 0%, #dac8ee 100%)",
  "linear-gradient(140deg, #f4ecfb 0%, #ddc8ef 100%)",
  "linear-gradient(140deg, #f7effc 0%, #e4d3f4 100%)",
];

const productTones = [
  "#e3d4f2",
  "#e8d9f4",
  "#ddd0ef",
  "#d9c7eb",
  "#eadcf6",
  "#d6c3ea",
  "#e6d7f3",
  "#dbc8ef",
];

const customChecklist = [
  "Choose colors and theme",
  "Send inspiration photo",
  "Set budget and date",
];

const steps = [
  {
    title: "Choose a design",
    description: "Select a ready bouquet or request a custom arrangement.",
  },
  {
    title: "Confirm details",
    description: "Share delivery address, preferences, and timing.",
  },
  {
    title: "Delivered in 1–3 days",
    description: "Cash on delivery and careful hand-off on arrival.",
  },
];

const instagramShots = Array.from({ length: 12 }, (_, index) => ({
  id: index + 1,
  src: heroShots[index % heroShots.length].src,
  alt: `Floral inspiration ${index + 1}`,
}));

const testimonials = [
  {
    name: "Rania",
    quote:
      "The bouquet felt bespoke and luxurious. Every detail was perfect for the ceremony.",
  },
  {
    name: "Leila",
    quote:
      "Flora understood my vision instantly. The colors were dreamy and elegant.",
  },
  {
    name: "Maha",
    quote:
      "Delivery was smooth and the finishing was impeccable. Highly recommended.",
  },
];

const faqs = [
  {
    question: "What is the delivery time?",
    answer: "We deliver within 1–3 days across the city.",
  },
  {
    question: "What payment methods are available?",
    answer: "Cash on delivery is available for all orders.",
  },
  {
    question: "Can I customize my bouquet?",
    answer: "Yes, custom orders are our specialty.",
  },
  {
    question: "How do I place a custom order?",
    answer: "Submit your inspiration and we will confirm the details.",
  },
  {
    question: "What is the return policy?",
    answer: "We review each request case-by-case for premium service.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: (duration = 0.6) => ({
    opacity: 1,
    y: 0,
    transition: { duration, ease: "easeOut" },
  }),
};

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const formatPrice = (amount: number, currency = "DZD") =>
  new Intl.NumberFormat("fr-DZ", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);

const handleRippleMove = (event: React.PointerEvent<HTMLElement>) => {
  const rect = event.currentTarget.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  event.currentTarget.style.setProperty("--ripple-x", `${x}px`);
  event.currentTarget.style.setProperty("--ripple-y", `${y}px`);
};

function IconCheck({ className }: IconProps) {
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
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function IconTruck({ className }: IconProps) {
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
      <path d="M3 7h11v9H3z" />
      <path d="M14 10h4l3 3v3h-7" />
      <circle cx="7" cy="19" r="1.5" />
      <circle cx="18" cy="19" r="1.5" />
    </svg>
  );
}

function IconRibbon({ className }: IconProps) {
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
      <circle cx="12" cy="8" r="4" />
      <path d="M8.5 11.5L7 21l5-3 5 3-1.5-9.5" />
    </svg>
  );
}

function IconHeart({ className }: IconProps) {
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
      <path d="M20.5 8.5c0 5-8.5 10-8.5 10s-8.5-5-8.5-10a4.5 4.5 0 018-2.5 4.5 4.5 0 018 2.5z" />
    </svg>
  );
}

function IconCart({ className }: IconProps) {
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
      <path d="M3 4h2l2.5 12h11l2-8H7" />
      <circle cx="10" cy="20" r="1" />
      <circle cx="18" cy="20" r="1" />
    </svg>
  );
}

function IconChat({ className }: IconProps) {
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
      <path d="M21 11.5a8.5 8.5 0 01-8.5 8.5H6l-3 3v-6.5A8.5 8.5 0 0111.5 3h1A8.5 8.5 0 0121 11.5z" />
    </svg>
  );
}

function IconChevronUp({ className }: IconProps) {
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
      <path d="M6 15l6-6 6 6" />
    </svg>
  );
}

function IconMenu({ className }: IconProps) {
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
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

function IconClose({ className }: IconProps) {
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
      <path d="M6 6l12 12" />
      <path d="M6 18l12-12" />
    </svg>
  );
}

function IconStar({ className }: IconProps) {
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
      <path d="M12 3.5l2.9 5.88 6.5.95-4.7 4.58 1.1 6.46L12 18.6l-5.8 3.07 1.1-6.46L2.6 10.33l6.5-.95L12 3.5z" />
    </svg>
  );
}

function LogoMark({ className }: { className?: string }) {
  return (
    <span className={`font-display tracking-[0.22em] ${className ?? ""}`}>
      Flora
    </span>
  );
}

export default function HomeContent({
  categories,
  products,
}: HomeContentProps) {
  const shouldReduceMotion = useReducedMotion();
  const router = useRouter();
  const [introComplete, setIntroComplete] = useState(false);
  const [language, setLanguage] = useState<LanguageOption>(languages[0]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hideHeader, setHideHeader] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const lastScroll = useRef(0);
  const cartCount = useCartCount();

  useEffect(() => {
    const stored = window.localStorage.getItem("flora_lang") as
      | LanguageOption["code"]
      | null;
    const detected = (() => {
      const browser = window.navigator.language?.toLowerCase() ?? "";
      if (browser.startsWith("ar")) return "AR";
      if (browser.startsWith("en")) return "EN";
      if (browser.startsWith("fr")) return "FR";
      return "FR";
    })();

    const code = stored ?? detected;
    const next = languages.find((item) => item.code === code) ?? languages[0];
    setLanguage(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language.code.toLowerCase();
    document.documentElement.dir = language.code === "AR" ? "rtl" : "ltr";
    window.localStorage.setItem("flora_lang", language.code);
  }, [language.code]);

  useEffect(() => {
    let cancelled = false;
    getSettings()
      .then((data) => {
        if (cancelled) return;
        setSettings(data);
      })
      .catch(() => null);

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!introComplete) return;

    const prefetchTargets = [
      "/shop",
      "/custom",
      "/checkout",
      "/categories",
      "/best-sellers",
    ];
    const idle = (callback: () => void) => {
      const requestIdleCallback = (
        window as unknown as {
          requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void;
        }
      ).requestIdleCallback;

      if (typeof requestIdleCallback === "function") {
        requestIdleCallback(callback, { timeout: 1500 });
      } else {
        window.setTimeout(callback, 250);
      }
    };

    idle(() => {
      prefetchTargets.forEach((path) => {
        try {
          router.prefetch(path);
        } catch {
          // ignore
        }
      });
    });
  }, [introComplete, router]);

  const categoryItems =
    categories && categories.length > 0
      ? categories.slice(0, 6).map((category, index) => ({
          id: category.id,
          title: `category ${index + 1}`,
          description: `Description ${index + 1}`,
          gradient: categoryGradients[index % categoryGradients.length],
        }))
      : fallbackCategories.map((_, index) => ({
          id: `fallback-${index}`,
          title: `Item ${index + 1}`,
          description: `Description ${index + 1}`,
          gradient: categoryGradients[index % categoryGradients.length],
        }));

  const productItems =
    products && products.length > 0
      ? products.slice(0, 8).map((product, index) => {
          const primaryImage =
            product.images?.find((image) => image.isPrimary) ??
            product.images?.[0];
          return {
            id: product.id,
            name: getLocalizedText(product.name, language.code, product.slug),
            slug: product.slug,
            priceCents: product.priceCents,
            currency: product.currency ?? "DZD",
            tag:
              product.tags?.[0]?.tag?.name ??
              (product.isAvailable ? "Available" : "Unavailable"),
            tone: productTones[index % productTones.length],
            imageUrl: getPublicImageUrl(primaryImage?.key),
          };
        })
      : fallbackProducts.map((product, index) => ({
          id: `fallback-${index}`,
          name: `Item ${index + 1}`,
          slug: product.slug,
          priceCents: product.priceCents,
          currency: "DZD",
          tag: product.tag,
          tone: productTones[index % productTones.length],
          imageUrl: null,
        }));

  useEffect(() => {
    const duration = shouldReduceMotion ? 0 : 800;
    const timer = setTimeout(() => setIntroComplete(true), duration);
    return () => clearTimeout(timer);
  }, [shouldReduceMotion]);

  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, []);

  useEffect(() => {
    let ticking = false;
    const last = {
      isScrolled: false,
      showBackToTop: false,
      hideHeader: false,
    };

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;

      window.requestAnimationFrame(() => {
        const current = window.scrollY;
        const nextIsScrolled = current > 12;
        const nextShowBackToTop = current > 480;
        const nextHideHeader = current > lastScroll.current && current > 120;

        if (nextIsScrolled !== last.isScrolled) {
          last.isScrolled = nextIsScrolled;
          setIsScrolled(nextIsScrolled);
        }
        if (nextShowBackToTop !== last.showBackToTop) {
          last.showBackToTop = nextShowBackToTop;
          setShowBackToTop(nextShowBackToTop);
        }
        if (nextHideHeader !== last.hideHeader) {
          last.hideHeader = nextHideHeader;
          setHideHeader(nextHideHeader);
        }

        lastScroll.current = current;
        ticking = false;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  return (
    <LayoutGroup>
      <main className="relative overflow-hidden">
        <AnimatePresence>
          {!introComplete && (
            <motion.div
              className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-flora-lavender text-flora-soft"
              initial={{ opacity: 1 }}
              exit={{
                opacity: 0,
                transition: { duration: shouldReduceMotion ? 0 : 0.25 },
              }}
            >
              <motion.div
                layoutId="flora-logo"
                className="flex w-[min(90vw,28rem)] flex-col items-center justify-center text-center"
                initial={{ scale: 1.04 }}
                animate={{ scale: 1 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.45,
                  ease: "easeOut",
                }}
              >
                <LogoMark className="block w-full text-5xl font-semibold tracking-[0.45em] text-flora-soft md:text-6xl" />
                <motion.p
                  className="mt-4 w-full text-center text-xs font-semibold uppercase tracking-[0.45em] text-flora-soft/90"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: shouldReduceMotion ? 0 : 0.15,
                    duration: 0.35,
                  }}
                >
                  Boutique de Mariage
                </motion.p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.header
          className={`sticky top-0 z-40 transition-all ${
            isScrolled
              ? "bg-white/70 shadow-sm backdrop-blur-xl"
              : "bg-transparent"
          } ${hideHeader ? "-translate-y-full" : "translate-y-0"}`}
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
            <motion.div
              layoutId="flora-logo"
              className="text-lg text-flora-deep"
            >
              <LogoMark className="text-xl font-semibold" />
            </motion.div>
            <nav className="hidden items-center gap-8 text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-flora-muted/80 md:flex">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="transition hover:text-flora-deep"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="btn-ghost px-3 py-2 md:hidden"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                aria-expanded={isMenuOpen}
                aria-label="Toggle navigation"
              >
                {isMenuOpen ? (
                  <IconClose className="h-4 w-4" />
                ) : (
                  <IconMenu className="h-4 w-4" />
                )}
              </button>
              <div className="hidden items-center gap-2 rounded-full border border-flora-deep/10 bg-white/70 px-2 py-1 text-[0.6rem] uppercase tracking-[0.35em] text-flora-muted md:flex">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={`rounded-full px-3 py-1 transition ${
                      language.code === lang.code
                        ? "bg-flora-deep text-flora-soft"
                        : "hover:text-flora-deep"
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
              <Link
                href="/checkout"
                prefetch
                className="btn-ghost relative gap-2 px-4 py-2"
              >
                <IconCart className="h-4 w-4" />
                Cart
                {cartCount > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-flora-deep text-[0.55rem] font-semibold leading-none text-flora-soft shadow-[0_6px_16px_rgba(91,43,130,0.25)]">
                    {cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </motion.header>

        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-30 bg-flora-deep/30 backdrop-blur-sm md:hidden"
              onClick={() => setIsMenuOpen(false)}
            >
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                transition={{ duration: 0.25 }}
                onClick={(event) => event.stopPropagation()}
                className="mx-4 mt-24 rounded-3xl border border-flora-deep/10 bg-white/90 p-6 shadow-card"
              >
                <div className="grid gap-4 text-sm font-semibold uppercase tracking-[0.28em] text-flora-deep">
                  {navLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      className="rounded-2xl border border-flora-deep/10 bg-white/80 px-4 py-3"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
                <div className="mt-6 flex items-center gap-2 rounded-full border border-flora-deep/10 bg-white/80 px-3 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-flora-muted">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setLanguage(lang)}
                      className={`rounded-full px-3 py-1 transition ${
                        language.code === lang.code
                          ? "bg-flora-deep text-flora-soft"
                          : "hover:text-flora-deep"
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <section className="relative pt-10">
          <div className="pointer-events-none absolute left-0 top-6 h-64 w-64 rounded-full bg-flora-lilac/40 blur-[120px]" />
          <div className="pointer-events-none absolute right-0 top-20 h-72 w-72 rounded-full bg-flora-lavender/30 blur-[160px]" />
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-16 md:grid-cols-[1.1fr,0.9fr]">
            <motion.div
              variants={stagger}
              initial="hidden"
              animate={introComplete ? "show" : "hidden"}
              className="flex flex-col gap-6"
            >
              <motion.div
                variants={fadeUp}
                custom={shouldReduceMotion ? 0 : 0.5}
                className="pill w-fit font-semibold"
              >
                Wedding Florals
              </motion.div>
              <motion.h1
                variants={fadeUp}
                custom={shouldReduceMotion ? 0 : 0.6}
                className="font-display text-4xl font-semibold leading-tight text-flora-deep md:text-6xl"
              >
                Bouquets made to feel unforgettable.
              </motion.h1>
              <motion.p
                variants={fadeUp}
                custom={shouldReduceMotion ? 0 : 0.6}
                className="max-w-lg text-base text-flora-muted/80"
              >
                Artificial bouquets for weddings and every special moment-ready
                designs or made-to-order, curated in soft luxury.
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
                <Link href="/shop" className="btn-primary">
                  Shop Bouquets
                </Link>
                <Link href="/custom" className="btn-secondary">
                  Request Custom Bouquet
                </Link>
              </motion.div>
            </motion.div>

            <motion.div
              className="relative"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.6,
                delay: 0.2,
              }}
            >
              <div className="absolute -left-10 -top-6 h-72 w-72 overflow-hidden rounded-full opacity-50 blur-[110px]">
                <Image
                  src={bg}
                  alt="Soft floral glow"
                  fill
                  sizes="(max-width: 768px) 60vw, 320px"
                  className="object-cover"
                />
              </div>
              <motion.div
                className="relative overflow-hidden rounded-[36px] border border-flora-deep/10 bg-white/80 p-5 shadow-bloom"
                animate={
                  shouldReduceMotion
                    ? undefined
                    : {
                        y: [0, -6, 0],
                      }
                }
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <div className="relative h-[340px] overflow-hidden rounded-[28px]">
                  <Image
                    src={heroShots[0].src}
                    alt={heroShots[0].alt}
                    fill
                    priority
                    sizes="(max-width: 768px) 92vw, 520px"
                    className="object-cover"
                  />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  {heroShots.slice(1).map((shot, index) => (
                    <motion.div
                      key={shot.alt}
                      initial={{ opacity: 0, y: 10 }}
                      animate={
                        introComplete
                          ? { opacity: 1, y: 0 }
                          : { opacity: 0, y: 10 }
                      }
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.4,
                        delay: shouldReduceMotion ? 0 : 0.1 + index * 0.1,
                        ease: "easeOut",
                      }}
                      className="relative h-28 overflow-hidden rounded-2xl border border-white/70 bg-white/60 shadow-card"
                    >
                      <Image
                        src={shot.src}
                        alt={shot.alt}
                        fill
                        sizes="(max-width: 768px) 45vw, 240px"
                        className="object-cover"
                      />
                    </motion.div>
                  ))}
                </div>
                <div className="mt-4 rounded-2xl border border-flora-deep/10 bg-white/90 p-4">
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-flora-deep/70">
                    Atelier selection
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-flora-deep">
                    Lumiere collection
                  </h3>
                  <p className="mt-1 text-sm text-flora-muted/70">
                    Soft light, layered texture, and couture finishing.
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        <section className="bg-white/70">
          <div className="mx-auto grid max-w-6xl gap-4 px-6 py-6 md:grid-cols-4">
            {trustItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-3 rounded-2xl border border-flora-deep/10 bg-white/80 px-4 py-3 text-xs uppercase tracking-[0.25em] text-flora-muted/80"
                >
                  <Icon className="h-4 w-4 text-flora-deep" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section id="shop" className="py-16 md:py-24">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="mx-auto max-w-6xl px-6"
          >
            <motion.div
              variants={fadeUp}
              className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/70">
                  Collections
                </p>
                <h2 className="mt-4 font-display text-4xl font-semibold text-flora-deep">
                  Curated for weddings and celebrations.
                </h2>
              </div>
              <Link
                href="/categories"
                className="btn-ghost btn-ripple w-fit"
                onPointerMove={handleRippleMove}
              >
                View all categories
              </Link>
            </motion.div>
            <motion.div
              variants={stagger}
              className="mt-10 grid gap-6 md:grid-cols-3"
            >
              {categoryItems.map((category) => (
                <motion.div
                  key={category.id}
                  variants={fadeUp}
                  className="card"
                >
                  <div
                    className="h-32 rounded-2xl"
                    style={{ backgroundImage: category.gradient }}
                  />
                  <h3 className="mt-5 font-display text-2xl font-semibold text-flora-deep">
                    {category.title}
                  </h3>
                  <p className="mt-2 text-sm text-flora-muted/70">
                    {category.description}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </section>

        <section id="best-sellers" className="py-16 md:py-24">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="mx-auto max-w-6xl px-6"
          >
            <motion.div
              variants={fadeUp}
              className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/70">
                  Best sellers
                </p>
                <h2 className="mt-4 font-display text-4xl font-semibold text-flora-deep">
                  Most loved designs this season.
                </h2>
              </div>
              <Link
                href="/best-sellers"
                className="btn-ghost btn-ripple w-fit"
                onPointerMove={handleRippleMove}
              >
                View details
              </Link>
            </motion.div>
            <motion.div
              variants={stagger}
              className="mt-10 grid gap-6 md:grid-cols-4"
            >
              {productItems.map((product) => (
                <motion.div
                  key={product.id}
                  variants={fadeUp}
                  className="card flex flex-col"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-flora-deep/10 px-3 py-1 text-[0.55rem] font-semibold uppercase tracking-[0.35em] text-flora-deep">
                      {product.tag}
                    </span>
                    <div
                      className="h-12 w-12 rounded-2xl"
                      style={{ backgroundColor: product.tone }}
                    />
                  </div>
                  {product.imageUrl ? (
                    <div className="relative mt-6 h-32 w-full overflow-hidden rounded-2xl">
                      <Image
                        src={product.imageUrl}
                        alt={product.name}
                        fill
                        sizes="(min-width: 768px) 25vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      className="mt-6 h-32 rounded-2xl"
                      style={{ backgroundColor: product.tone }}
                    />
                  )}
                  <h3 className="mt-5 font-display text-xl font-semibold text-flora-deep">
                    {product.name}
                  </h3>
                  <p className="mt-2 text-sm text-flora-muted/70">
                    {formatPrice(product.priceCents, product.currency)}
                  </p>
                  <Link
                    href={{ pathname: "/shop/[slug]", params: { slug: product.slug } }}
                    className="btn-secondary mt-6 w-full"
                  >
                    View details
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </section>

        <section id="custom" className="py-16 md:py-24">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="mx-auto max-w-6xl px-6"
          >
            <motion.div
              variants={fadeUp}
              className="grid gap-8 rounded-[32px] border border-flora-deep/10 bg-gradient-to-br from-[#f7f1fb] via-[#efe6f7] to-[#e2d3f1] p-10 shadow-card md:grid-cols-[1.2fr,0.8fr]"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/70">
                  Custom bouquet
                </p>
                <h2 className="mt-4 font-display text-4xl font-semibold text-flora-deep">
                  Want something personalized?
                </h2>
                <p className="mt-4 text-sm text-flora-muted/70">
                  Our studio will curate a bespoke arrangement that matches your
                  palette, venue, and vision.
                </p>
                <div className="mt-6 grid gap-3 text-sm text-flora-muted">
                  {customChecklist.map((item) => (
                    <div key={item} className="flex items-center gap-3">
                      <IconCheck className="h-4 w-4 text-flora-deep" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
                <Link href="/custom" className="btn-primary mt-8">
                  Request Custom Bouquet
                </Link>
              </div>
              <div className="grid gap-4">
                {customGallery.map((shot) => (
                  <div
                    key={shot.alt}
                    className="relative h-28 overflow-hidden rounded-2xl border border-white/70 shadow-card"
                  >
                    <Image
                      src={shot.src}
                      alt={shot.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 240px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </section>

        <section id="about" className="py-16 md:py-24">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="mx-auto max-w-6xl px-6"
          >
            <motion.div variants={fadeUp} className="flex flex-col gap-4">
              <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/70">
                How it works
              </p>
              <h2 className="font-display text-4xl font-semibold text-flora-deep">
                Simple, elegant ordering.
              </h2>
            </motion.div>
            <motion.div
              variants={stagger}
              className="mt-10 grid gap-6 md:grid-cols-3"
            >
              {steps.map((step, index) => (
                <motion.div key={step.title} variants={fadeUp} className="card">
                  <div className="text-xs font-semibold uppercase tracking-[0.4em] text-flora-deep/60">
                    Step {index + 1}
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-semibold text-flora-deep">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm text-flora-muted/70">
                    {step.description}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </section>

        <section id="faq" className="py-16 md:py-24">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="mx-auto max-w-6xl px-6"
          >
            <motion.div
              variants={fadeUp}
              className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/70">
                  Seen on Instagram
                </p>
                <h2 className="mt-4 font-display text-4xl font-semibold text-flora-deep">
                  Follow the atelier.
                </h2>
              </div>
              <a
                href="https://www.instagram.com/ra._moda?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
                className="btn-ghost btn-ripple w-fit"
                target="_blank"
                rel="noreferrer"
                onPointerMove={handleRippleMove}
              >
                Follow us
              </a>
            </motion.div>
            <motion.div
              variants={stagger}
              className="mt-10 grid gap-4 md:grid-cols-6"
            >
              {instagramShots.map((shot) => (
                <motion.div
                  key={shot.id}
                  variants={fadeUp}
                  className="relative aspect-square overflow-hidden rounded-2xl border border-white/70 shadow-card"
                >
                  <Image
                    src={shot.src}
                    alt={shot.alt}
                    fill
                    sizes="(max-width: 768px) 33vw, 160px"
                    className="object-cover"
                  />
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </section>

        <section className="py-16 md:py-24">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="mx-auto max-w-6xl px-6"
          >
            <motion.div variants={fadeUp} className="flex flex-col gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/70">
                Testimonials
              </p>
              <h2 className="font-display text-4xl font-semibold text-flora-deep">
                Words from our clients.
              </h2>
            </motion.div>
            <motion.div
              variants={stagger}
              className="mt-10 grid gap-6 md:grid-cols-3"
            >
              {testimonials.map((item) => (
                <motion.div key={item.name} variants={fadeUp} className="card">
                  <div className="flex items-center gap-2 text-flora-deep">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <IconStar key={index} className="h-4 w-4" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm text-flora-muted/80">
                    “{item.quote}”
                  </p>
                  <p className="mt-4 text-xs uppercase tracking-[0.35em] text-flora-deep/70">
                    {item.name}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </section>

        <section className="py-16 md:py-24">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="mx-auto max-w-6xl px-6"
          >
            <motion.div variants={fadeUp} className="flex flex-col gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/70">
                FAQ
              </p>
              <h2 className="font-display text-4xl font-semibold text-flora-deep">
                Answers to common questions.
              </h2>
            </motion.div>
            <motion.div variants={stagger} className="mt-10 grid gap-4">
              {faqs.map((item) => (
                <motion.div
                  key={item.question}
                  variants={fadeUp}
                  className="card"
                >
                  <h3 className="font-display text-2xl font-semibold text-flora-deep">
                    {item.question}
                  </h3>
                  <p className="mt-2 text-sm text-flora-muted/70">
                    {item.answer}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </section>

        <footer id="contact" className="border-t border-flora-deep/10 py-12">
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid gap-10 md:grid-cols-3">
              <div>
                <LogoMark className="text-2xl font-semibold text-flora-deep" />
                <p className="mt-4 max-w-sm text-sm text-flora-muted/70">
                  Elegant wedding bouquets and custom florals with couture
                  finishing.
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-flora-deep/60">
                  Links
                </p>
                <div className="mt-4 grid gap-2 text-sm text-flora-muted/70">
                  <Link
                    href="/shop"
                    className="transition hover:text-flora-deep"
                  >
                    Shop
                  </Link>
                  <Link
                    href="/custom"
                    className="transition hover:text-flora-deep"
                  >
                    Custom bouquet
                  </Link>
                  <a href="#about" className="transition hover:text-flora-deep">
                    About
                  </a>
                  <a href="#faq" className="transition hover:text-flora-deep">
                    FAQ
                  </a>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-flora-deep/60">
                  Contact
                </p>
                <div className="mt-4 grid gap-2 text-sm text-flora-muted/70">
                  <a
                    className="transition hover:text-flora-deep"
                    href={`mailto:${settings?.contactEmail ?? "flora@gmail.com"}`}
                  >
                    {settings?.contactEmail ?? "flora@gmail.com"}
                  </a>
                  <a
                    className="transition hover:text-flora-deep"
                    href={`tel:${settings?.contactPhone ?? "+213 000 000 000"}`}
                  >
                    {settings?.contactPhone ?? "+213 000 000 000"}
                  </a>
                  {settings?.whatsapp ? (
                    <a
                      className="transition hover:text-flora-deep"
                      href={`https://wa.me/${settings.whatsapp.replace(/[^\d]/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      WhatsApp
                    </a>
                  ) : null}
                  {settings?.codEnabled === false ? null : (
                    <span className="text-xs text-flora-muted/60">
                      Cash on delivery available
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-10 border-t border-flora-deep/10 pt-6 text-xs text-flora-muted/60">
              © {new Date().getFullYear()} Flora
            </div>
          </div>
        </footer>

        <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-3">
          <button
            type="button"
            className="btn-primary h-12 w-12 rounded-full px-0 py-0"
          >
            <IconChat className="h-5 w-5" />
          </button>
          <AnimatePresence>
            {showBackToTop && (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="btn-secondary h-11 w-11 rounded-full px-0 py-0"
              >
                <IconChevronUp className="h-5 w-5" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </main>
    </LayoutGroup>
  );
}
