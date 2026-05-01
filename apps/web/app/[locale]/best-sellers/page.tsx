import { Link } from "../../../lib/navigation";
import { getProducts } from "../../../lib/api";
import type { Product } from "../../../lib/types";

const productTones = [
  "#e3d4f2",
  "#e8d9f4",
  "#ddd0ef",
  "#d9c7eb",
  "#eadcf6",
  "#d6c3ea",
  "#e6d7f3",
  "#dbc8ef"
];

const fallbackProducts = [
  { slug: "lumiere-pearl", priceCents: 3000, tag: "Best seller" },
  { slug: "amour-eternel", priceCents: 3000, tag: "New" },
  { slug: "soft-reverie", priceCents: 3000, tag: "Best seller" },
  { slug: "rose-atelier", priceCents: 3000, tag: "Limited" },
  { slug: "moonlit-silk", priceCents: 3000, tag: "New" },
  { slug: "fleur-royale", priceCents: 3000, tag: "Best seller" },
  { slug: "lavande-muse", priceCents: 3000, tag: "New" },
  { slug: "noor-blush", priceCents: 3000, tag: "Best seller" }
];

const formatPrice = (amount: number, currency = "DZD") =>
  new Intl.NumberFormat("fr-DZ", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(amount);

export default async function BestSellersPage() {
  let products: Product[] = [];

  try {
    const list = await getProducts("", { next: { revalidate: 60 } });
    products = list.items;
  } catch {
    products = [];
  }

  const source = products.length > 0 ? products.slice(0, 8) : [];
  const items =
    source.length > 0
      ? source.map((product, index) => ({
        id: product.id,
        name: `Item ${index + 1}`,
        slug: product.slug,
        priceCents: product.priceCents,
        currency: product.currency ?? "DZD",
        tag:
          product.tags?.[0]?.tag?.name ??
          (product.isAvailable ? "Available" : "Unavailable"),
        tone: productTones[index % productTones.length]
      }))
      : fallbackProducts.map((product, index) => ({
        id: `fallback-${index}`,
        name: `Item ${index + 1}`,
        slug: product.slug,
        priceCents: product.priceCents,
        currency: "DZD",
        tag: product.tag,
        tone: productTones[index % productTones.length]
      }));

  return (
    <main className="relative overflow-hidden text-flora-muted">
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-10">
        <nav className="text-xs font-semibold uppercase tracking-[0.35em] text-flora-muted/70">
          <Link href="/" className="transition hover:text-flora-deep">
            Home
          </Link>
          <span className="mx-2 text-flora-muted/40">/</span>
          <span className="text-flora-deep">Best sellers</span>
        </nav>

        <div className="mt-10 space-y-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/70">
              Best sellers
            </p>
            <h1 className="mt-4 font-display text-4xl font-semibold text-flora-deep">
              Most loved designs this season.
            </h1>
            <p className="mt-3 text-sm text-flora-muted/80">
              Explore our top picks and signature arrangements.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-4">
            {items.map((product) => (
              <div key={product.id} className="card flex flex-col">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-flora-deep/10 px-3 py-1 text-[0.55rem] font-semibold uppercase tracking-[0.35em] text-flora-deep">
                    {product.tag}
                  </span>
                  <div
                    className="h-12 w-12 rounded-2xl"
                    style={{ backgroundColor: product.tone }}
                  />
                </div>
                <div
                  className="mt-6 h-32 rounded-2xl"
                  style={{ backgroundColor: product.tone }}
                />
                <h3 className="mt-5 font-display text-xl font-semibold text-flora-deep">
                  {product.name}
                </h3>
                <p className="mt-2 text-sm text-flora-muted/70">
                  {formatPrice(product.priceCents, product.currency)}
                </p>
                <Link
                  href={{
                    pathname: "/shop/[slug]",
                    params: { slug: product.slug },
                  }}
                  className="btn-secondary mt-6 w-full"
                >
                  View details
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
