import Link from "next/link";

function withLocalePrefix(locale: string, pathname: string) {
  const cleanPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  if (locale === "en") return cleanPath;
  return cleanPath === "/" ? `/${locale}` : `/${locale}${cleanPath}`;
}

export default function CheckoutPage({ params }: { params: { locale: string } }) {
  const homeHref = withLocalePrefix(params.locale, "/");
  const shopHref = withLocalePrefix(params.locale, "/shop");

  return (
    <main className="relative overflow-hidden text-flora-muted">
      <section className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center gap-6 px-6 py-16 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/70">
          Checkout
        </p>
        <h1 className="font-display text-4xl font-semibold text-flora-deep">
          We're almost ready.
        </h1>
        <p className="max-w-xl text-sm text-flora-muted/80">
          Checkout is being finalized. In the meantime, browse bouquets and submit a request to
          confirm availability and delivery.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href={shopHref} className="btn-primary">
            Browse bouquets
          </Link>
          <Link href={homeHref} className="btn-secondary">
            Return home
          </Link>
        </div>
      </section>
    </main>
  );
}
