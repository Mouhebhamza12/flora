import { Link } from "../../../lib/navigation";
import { getTranslations } from "next-intl/server";
import ProductListClient from "../../../components/shop/ProductListClient";
import { locales } from "../../../i18n";

export function generateStaticParams() {
  return locales.map((locale: string) => ({ locale }));
}

export const revalidate = 60;

// Render a fast server-side shell and mount a client component that fetches products
// to avoid blocking the App Router Flight response on slow API calls.

export default async function ShopPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = await getTranslations("Shop");

  return (
    <main className="relative min-h-screen overflow-hidden text-flora-muted">
      {/* Blobs similar to home for consistency, but subtle */}
      <div className="pointer-events-none absolute -left-24 top-20 h-[28rem] w-[28rem] rounded-full bg-rose-cream/40 blur-[150px]" />
      <div className="pointer-events-none absolute -right-24 top-10 h-[30rem] w-[30rem] rounded-full bg-rose-blush/20 blur-[160px]" />

      <section className="mx-auto max-w-7xl px-6 pb-24 pt-16">
        {/* Nav / Breadcrumbs */}
        <nav className="mb-12 text-center text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-rose-deep/60">
          <Link href="/" className="transition hover:text-rose-earth">
            {t("nav_home")}
          </Link>
          <span className="mx-3 text-rose-deep/30">/</span>
          <span className="text-rose-earth">{t("nav_bouquets")}</span>
        </nav>

        {/* Header - Centered & Refined */}
        <div className="mx-auto mb-20 max-w-3xl text-center">
          <span className="inline-block mb-4 text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-rose-deep/80">
            {t("section_title")}
          </span>
          <h1 className="font-display text-5xl font-light text-rose-earth md:text-6xl">
            {t("headline")}
          </h1>
          <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-rose-earth/70">
            {t("description")}
          </p>

          <div className="mt-8">
            <Link
              href="/custom"
              className="group inline-flex items-center gap-2 border-b border-rose-deep/30 pb-1 text-sm font-medium text-rose-deep transition-colors hover:border-rose-deep"
            >
              {t("prefer_custom")}
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>
        </div>

        {/* Product Grid - client-driven list for instant navigation feedback */}
        <ProductListClient locale={locale} />
      </section>
    </main>
  );
}
