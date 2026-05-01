"use client";

// Legacy homepage (kept for reference)

import { Link } from "../lib/navigation";
import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import LanguageSwitcher from "./LanguageSwitcher";

export default function WelcomePage() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [introComplete, setIntroComplete] = useState(false);

  useEffect(() => {
    const duration = shouldReduceMotion ? 0 : 800;
    const timer = window.setTimeout(() => setIntroComplete(true), duration);
    return () => window.clearTimeout(timer);
  }, [shouldReduceMotion]);

  useEffect(() => {
    if (!introComplete) return;
    const timer = window.setTimeout(() => {
      router.prefetch("/shop");
      router.prefetch("/custom");
    }, 250);
    return () => window.clearTimeout(timer);
  }, [introComplete, router]);

  return (
    <LayoutGroup>
      <main className="relative overflow-hidden text-flora-muted">
        <AnimatePresence>
          {!introComplete && (
            <motion.div
              className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-flora-lavender text-flora-soft"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: shouldReduceMotion ? 0 : 0.25 } }}
            >
              <motion.div
                layoutId="flora-logo"
                className="flex w-[min(90vw,28rem)] flex-col items-center justify-center text-center"
                initial={{ scale: 1.04 }}
                animate={{ scale: 1 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.45, ease: "easeOut" }}
              >
                <span className="font-display text-5xl font-semibold tracking-[0.45em] text-flora-soft md:text-6xl">
                  Flora
                </span>
                <motion.p
                  className="mt-4 w-full text-center text-xs font-semibold uppercase tracking-[0.45em] text-flora-soft/90"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: shouldReduceMotion ? 0 : 0.15, duration: 0.35 }}
                >
                  Boutique de Mariage
                </motion.p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <header className="sticky top-0 z-40 border-b border-flora-deep/10 bg-white/70 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <motion.div layoutId="flora-logo">
              <Link
                href="/"
                className="font-display text-xl font-semibold tracking-[0.18em] text-flora-deep"
              >
                Flora
              </Link>
            </motion.div>
            <nav className="hidden items-center gap-8 text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-flora-muted/80 md:flex">
              <Link href="/shop" prefetch className="transition hover:text-flora-deep">
                Bouquets
              </Link>
              <Link href="/custom" prefetch className="transition hover:text-flora-deep">
                Custom order
              </Link>
              <a href="#about" className="transition hover:text-flora-deep">
                About
              </a>
              <a href="#contact" className="transition hover:text-flora-deep">
                Contact
              </a>
            </nav>
            <LanguageSwitcher />
          </div>
        </header>

        <section className="relative">
          <div className="pointer-events-none absolute -left-20 top-10 h-[28rem] w-[28rem] rounded-full bg-flora-lilac/40 blur-[140px]" />
          <div className="pointer-events-none absolute -right-24 top-24 h-[32rem] w-[32rem] rounded-full bg-flora-lavender/30 blur-[160px]" />

          <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-14 pt-14 md:grid-cols-[1.05fr,0.95fr]">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.45, ease: "easeOut" }}
              className="space-y-7"
            >
              <p className="pill w-fit font-semibold">Artificial florals</p>
              <h1 className="font-display text-4xl font-semibold leading-tight text-flora-deep md:text-6xl">
                Bouquets that look real — and stay perfect.
              </h1>
              <p className="max-w-xl text-base text-flora-muted/80">
                Pick a pre-made bouquet or request a custom design. Submit your details and we’ll
                contact you to confirm everything.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/shop" prefetch className="btn-primary btn-ripple">
                  Browse bouquets
                </Link>
                <Link href="/custom" prefetch className="btn-secondary btn-ripple">
                  Custom request
                </Link>
              </div>
              <div className="text-xs text-flora-muted/70">
                We confirm by phone or WhatsApp • Delivery 1–3 days
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: "easeOut", delay: 0.05 }}
              className="relative"
            >
              <div className="absolute -inset-6 rounded-[46px] bg-white/40 blur-2xl" />
              <div className="relative overflow-hidden rounded-[44px] border border-flora-deep/10 bg-white/70 p-6 shadow-bloom">
                <div className="grid gap-4 md:grid-cols-2">
                  <div
                    className="relative overflow-hidden rounded-[28px] border border-flora-deep/10 bg-white/80 p-5"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle at 20% 10%, rgba(176,153,199,0.45), transparent 55%), radial-gradient(circle at 80% 70%, rgba(216,198,230,0.55), transparent 55%), linear-gradient(180deg, rgba(255,255,255,0.9), rgba(244,238,248,0.72))"
                    }}
                  >
                    <p className="text-[0.6rem] font-semibold uppercase tracking-[0.42em] text-flora-deep/60">
                      Studio palette
                    </p>
                    <p className="mt-3 font-display text-2xl font-semibold text-flora-deep">
                      Soft, bridal, luxe
                    </p>
                    <p className="mt-2 text-sm text-flora-muted/70">
                      Ivory • blush • lilac • pearl
                    </p>
                  </div>

                  <div className="grid gap-4">
                    <div
                      className="h-32 overflow-hidden rounded-[28px] border border-flora-deep/10 bg-white/80"
                      style={{
                        backgroundImage:
                          "radial-gradient(circle at 25% 30%, rgba(232,217,244,0.95), transparent 60%), radial-gradient(circle at 70% 20%, rgba(216,198,230,0.8), transparent 65%), radial-gradient(circle at 55% 80%, rgba(176,153,199,0.55), transparent 60%)"
                      }}
                    />
                    <div
                      className="h-32 overflow-hidden rounded-[28px] border border-flora-deep/10 bg-white/80"
                      style={{
                        backgroundImage:
                          "linear-gradient(135deg, rgba(250,247,253,0.9), rgba(232,217,244,0.85)), radial-gradient(circle at 30% 70%, rgba(91,43,130,0.12), transparent 60%)"
                      }}
                    />
                  </div>
                </div>
                <div className="mt-6 flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.35em] text-flora-muted/70">
                    Two ways to order
                  </p>
                  <p className="text-xs text-flora-muted/60">No checkout needed</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-14">
          <div className="grid gap-6 md:grid-cols-2">
            <Link
              href="/shop"
              prefetch
              className="group relative aspect-[5/4] overflow-hidden rounded-[44px] border border-flora-deep/10 bg-white/70 shadow-card"
            >
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 20% 20%, rgba(216,198,230,0.65), transparent 55%), radial-gradient(circle at 85% 40%, rgba(176,153,199,0.45), transparent 55%), linear-gradient(160deg, rgba(255,255,255,0.9), rgba(244,238,248,0.78))"
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white/80 via-white/30 to-transparent" />
              <div className="relative grid h-full content-end gap-3 p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/60">
                  Pre-made
                </p>
                <h2 className="font-display text-3xl font-semibold text-flora-deep md:text-4xl">
                  Choose a bouquet
                </h2>
                <p className="max-w-md text-sm text-flora-muted/70">
                  Browse available designs and send one request — we confirm everything with you.
                </p>
                <span className="mt-2 inline-flex w-fit items-center gap-2 text-xs font-semibold uppercase tracking-[0.32em] text-flora-deep transition group-hover:translate-x-0.5">
                  View bouquets →
                </span>
              </div>
            </Link>

            <Link
              href="/custom"
              prefetch
              className="group relative aspect-[5/4] overflow-hidden rounded-[44px] border border-flora-deep/10 bg-white/70 shadow-card"
            >
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 70% 20%, rgba(232,217,244,0.9), transparent 55%), radial-gradient(circle at 25% 70%, rgba(216,198,230,0.65), transparent 55%), linear-gradient(145deg, rgba(255,255,255,0.9), rgba(244,238,248,0.74))"
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white/80 via-white/30 to-transparent" />
              <div className="relative grid h-full content-end gap-3 p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/60">
                  Custom
                </p>
                <h2 className="font-display text-3xl font-semibold text-flora-deep md:text-4xl">
                  Design it with us
                </h2>
                <p className="max-w-md text-sm text-flora-muted/70">
                  Upload inspiration photos, tell us your colors + budget, and we’ll contact you.
                </p>
                <span className="mt-2 inline-flex w-fit items-center gap-2 text-xs font-semibold uppercase tracking-[0.32em] text-flora-deep transition group-hover:translate-x-0.5">
                  Start request →
                </span>
              </div>
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-14">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div className="order-2 md:order-1">
              <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/60">
                A note from the owner
              </p>
              <h2 id="about" className="mt-4 font-display text-4xl font-semibold text-flora-deep">
                Welcome — I’m glad you found us.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-flora-muted/80">
                Flora is a small wedding studio focused on elegant artificial bouquets with
                premium finishing. We keep the process personal: you submit a request, and we
                confirm availability, delivery timing, and final details with you.
              </p>
              <ul className="mt-6 grid gap-3 text-sm text-flora-muted/75">
                <li>Long-lasting bouquets that stay photo-perfect</li>
                <li>Same soft luxury look — without seasonal limits</li>
                <li>Fast confirmation by phone or WhatsApp</li>
              </ul>
            </div>

            <div className="order-1 md:order-2">
              <div
                className="relative aspect-[4/5] overflow-hidden rounded-[52px] border border-flora-deep/10 bg-white/70 shadow-bloom"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 40% 25%, rgba(216,198,230,0.7), transparent 55%), radial-gradient(circle at 70% 70%, rgba(176,153,199,0.45), transparent 55%), linear-gradient(180deg, rgba(255,255,255,0.9), rgba(244,238,248,0.74))"
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-white/70 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 rounded-[28px] border border-flora-deep/10 bg-white/70 px-5 py-4 backdrop-blur">
                  <p className="text-xs font-semibold uppercase tracking-[0.35em] text-flora-deep/60">
                    Studio promise
                  </p>
                  <p className="mt-2 text-sm text-flora-muted/75">
                    Every order is confirmed with you before we start.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <footer id="contact" className="border-t border-flora-deep/10 py-12">
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid gap-10 md:grid-cols-3">
              <div>
                <p className="font-display text-xl font-semibold tracking-[0.18em] text-flora-deep">
                  Flora
                </p>
                <p className="mt-4 max-w-sm text-sm text-flora-muted/70">
                  Ready-made and custom artificial bouquets for weddings and celebrations.
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-flora-deep/60">
                  Links
                </p>
                <div className="mt-4 grid gap-2 text-sm text-flora-muted/70">
                  <Link href="/shop" prefetch className="transition hover:text-flora-deep">
                    Bouquets
                  </Link>
                  <Link href="/custom" prefetch className="transition hover:text-flora-deep">
                    Custom order
                  </Link>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-flora-deep/60">
                  Contact
                </p>
                <div className="mt-4 grid gap-2 text-sm text-flora-muted/70">
                  <a className="transition hover:text-flora-deep" href="mailto:flora@gmail.com">
                    flora@gmail.com
                  </a>
                  <a className="transition hover:text-flora-deep" href="tel:+213000000000">
                    +213 000 000 000
                  </a>
                  <span className="text-xs text-flora-muted/60">
                    We confirm every request with you.
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-10 border-t border-flora-deep/10 pt-6 text-xs text-flora-muted/60">
              © {new Date().getFullYear()} Flora
            </div>
          </div>
        </footer>
      </main>
    </LayoutGroup>
  );
}
