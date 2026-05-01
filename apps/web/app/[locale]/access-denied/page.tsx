import Link from "next/link";

function withLocalePrefix(locale: string, pathname: string) {
  const cleanPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  if (locale === "en") return cleanPath;
  return cleanPath === "/" ? `/${locale}` : `/${locale}${cleanPath}`;
}

export default function AccessDeniedPage({ params }: { params: { locale: string } }) {
  const homeHref = withLocalePrefix(params.locale, "/");

  return (
    <main className="relative overflow-hidden text-flora-muted">
      <section className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center gap-6 px-6 py-16 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/70">
          Access denied
        </p>
        <h1 className="font-display text-4xl font-semibold text-flora-deep">
          This area is restricted.
        </h1>
        <p className="max-w-xl text-sm text-flora-muted/80">
          If you have admin access, use the private entry to continue.
        </p>
        <Link href={homeHref} className="btn-secondary">
          Return home
        </Link>
      </section>
    </main>
  );
}

