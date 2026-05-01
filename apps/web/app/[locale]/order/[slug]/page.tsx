import { Link } from "../../../../lib/navigation";
import { notFound } from "next/navigation";
import PremadeOrderForm from "../../../../components/PremadeOrderForm";
import { getProduct } from "../../../../lib/api";
import { getLocalizedText } from "../../../../lib/localized";

export default async function PremadeOrderPage({
  params
}: {
  params: { locale: "en" | "fr" | "ar"; slug: string };
}) {
  let product = null;

  try {
    product = await getProduct(params.slug, { next: { revalidate: 60 } });
  } catch {
    product = null;
  }

  if (!product) {
    notFound();
  }

  const name = getLocalizedText(product.name, params.locale, product.slug);

  return (
    <main className="relative overflow-hidden text-flora-muted">
      <div className="pointer-events-none absolute -left-24 top-20 h-[28rem] w-[28rem] rounded-full bg-flora-lilac/35 blur-[150px]" />
      <div className="pointer-events-none absolute -right-24 top-10 h-[30rem] w-[30rem] rounded-full bg-flora-lavender/25 blur-[160px]" />

      <section className="mx-auto max-w-6xl px-6 pb-16 pt-10">
        <nav className="text-center text-xs font-semibold uppercase tracking-[0.35em] text-flora-muted/70">
          <Link href="/" className="transition hover:text-flora-deep">
            Home
          </Link>
          <span className="mx-2 text-flora-muted/40">/</span>
          <Link href="/shop" className="transition hover:text-flora-deep">
            Bouquets
          </Link>
          <span className="mx-2 text-flora-muted/40">/</span>
          <span className="text-flora-deep">Request</span>
        </nav>

        <div className="mt-12 grid gap-10 md:grid-cols-[1.05fr,0.95fr]">
          <div className="space-y-6">
            <div className="card">
              <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/70">
                Selected bouquet
              </p>
              <h1 className="mt-5 font-display text-5xl font-semibold text-flora-deep">
                {name}
              </h1>
              <p className="mt-4 text-sm text-flora-muted/80">
                You’re requesting a single bouquet. After you submit your details, we confirm
                availability and delivery with you.
              </p>
            </div>
          </div>

          <PremadeOrderForm
            product={{
              id: product.id,
              slug: product.slug,
              name,
              priceCents: product.priceCents,
              currency: product.currency
            }}
          />
        </div>
      </section>
    </main>
  );
}
