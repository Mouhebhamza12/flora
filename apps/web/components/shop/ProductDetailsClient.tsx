"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Link } from "../../lib/navigation";
import { getPublicImageUrl } from "../../lib/images";
import { getCached, setCached } from "../../lib/client-cache";
import { ProductSkeleton } from "../skeletons/ProductSkeleton";
import ProductGallery from "./ProductGallery";
import { getProduct, getProducts } from "../../lib/api";
import type { Product } from "../../lib/types";

function scheduleIdle(callback: () => void) {
  const requestIdleCallback = (
    window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    }
  ).requestIdleCallback;

  if (typeof requestIdleCallback === "function") {
    return requestIdleCallback(callback, { timeout: 1500 });
  }
  return window.setTimeout(callback, 250);
}

function formatPrice(amount: number, currency = "DZD") {
  return new Intl.NumberFormat("fr-DZ", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount ?? 0);
}

export default function ProductDetailsClient({
  slug,
  locale,
}: {
  slug: string;
  locale: string;
}) {
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    const cachedProduct = getCached(`product:${slug}`) as Product | undefined;
    const cachedList = getCached("/products") as Product[] | undefined;

    if (cachedProduct) setProduct(cachedProduct);
    if (cachedList) setRelated(cachedList.filter((i) => i.slug !== slug).slice(0, 4));

    scheduleIdle(() => {
      Promise.allSettled([
        getProduct(slug),
        getProducts(),
      ])
        .then(([pRes, lRes]) => {
          if (!mounted) return;

          if (pRes.status === "fulfilled") {
            setProduct(pRes.value);
            setCached(`product:${slug}`, pRes.value);
          }

          if (lRes.status === "fulfilled") {
            const list = lRes.value.items.filter((i) => i.slug !== slug);
            setRelated(list.slice(0, 4));
            setCached("/products", lRes.value.items);
          }
        })
        .catch(() => null)
        .finally(() => {
          if (!mounted) return;
          setLoading(false);
        });
    });

    return () => {
      mounted = false;
    };
  }, [slug]);

  const name = useMemo(() => {
    if (!product) return slug;
    const localized = product.name as Record<string, string | undefined>;
    return localized?.[locale] ?? localized?.en ?? product.slug;
  }, [product, locale, slug]);

  const description = useMemo(() => {
    if (!product?.description) return null;
    const localized = product.description as Record<string, string | undefined>;
    return localized?.[locale] ?? localized?.en ?? null;
  }, [product, locale]);

  if (loading && !product) return <ProductSkeleton />;

  if (!product) {
    return (
      <div className="p-8 text-center">
        <p className="text-xl font-semibold">Product not found</p>
        <div className="mt-4">
          <Link href="/shop">Back to shop</Link>
        </div>
      </div>
    );
  }

  const tag = product.tags?.[0]?.tag?.name ?? (product.isAvailable ? "Available" : "Unavailable");
  const currency = product.currency ?? "DZD";
  const priceCents = product.priceCents ?? 0;
  const images = product.images ?? [];

  return (
    <main className="relative min-h-screen overflow-hidden text-flora-muted">
      <div className="pointer-events-none absolute -left-24 top-20 h-[28rem] w-[28rem] rounded-full bg-rose-cream/40 blur-[150px]" />
      <div className="pointer-events-none absolute -right-24 top-10 h-[30rem] w-[30rem] rounded-full bg-rose-blush/20 blur-[160px]" />

      <section className="mx-auto max-w-7xl px-6 pb-24 pt-10">
        <nav className="text-center text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-rose-deep/60">
          <Link href="/" className="transition hover:text-rose-earth">
            Home
          </Link>
          <span className="mx-3 text-rose-deep/30">/</span>
          <Link href="/shop" className="transition hover:text-rose-earth">
            Bouquets
          </Link>
          <span className="mx-3 text-rose-deep/30">/</span>
          <span className="text-rose-earth">{name}</span>
        </nav>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.1fr,0.9fr]">
          <div className="flex justify-center">
            <ProductGallery images={images} name={name} />
          </div>

          <div className="relative flex flex-col justify-center rounded-sm bg-gradient-to-br from-rose-ivory/50 to-rose-cream/30 p-8 lg:p-16">
            <span className="inline-flex w-fit items-center rounded-sm bg-white/80 px-3 py-1.5 text-[0.55rem] font-semibold uppercase tracking-[0.25em] text-rose-earth backdrop-blur">
              {tag}
            </span>

            <h1 className="mt-8 font-display text-5xl font-light leading-tight text-rose-earth md:text-6xl">
              {name}
            </h1>

            <p className="mt-6 font-display text-3xl font-medium text-rose-deep">
              {formatPrice(priceCents, currency)}
            </p>

            {description && (
              <p className="mt-8 text-lg leading-relaxed text-rose-earth/70">
                {description}
              </p>
            )}

            <div className="mt-12 flex flex-col gap-4 sm:flex-row">
              <Link
                href={{ pathname: "/order/[slug]", params: { slug: product.slug } }}
                className="flex-1 rounded-sm bg-rose-earth px-8 py-4 text-center text-sm font-bold uppercase tracking-widest text-rose-ivory transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Request Bouquet
              </Link>
              <Link
                href="/custom"
                className="flex-1 rounded-sm border-2 border-rose-deep/20 px-8 py-4 text-center text-sm font-bold uppercase tracking-widest text-rose-earth transition-colors hover:border-rose-deep/50 hover:bg-rose-deep/5"
              >
                Custom Order
              </Link>
            </div>

            <div className="mt-8 rounded-sm bg-rose-cream/30 p-6">
              <p className="text-sm uppercase tracking-wider text-rose-deep/70">
                Delivery &amp; Payment
              </p>
              <p className="mt-2 text-sm leading-relaxed text-rose-earth/70">
                Cash on delivery available.
              </p>
            </div>

            <p className="mt-6 text-xs uppercase tracking-[0.3em] text-rose-deep/60">
              {product.isAvailable ? "✓ In Stock" : "Out of Stock"}
            </p>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="pb-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-16 text-center">
              <span className="mb-4 inline-block text-xs font-bold uppercase tracking-[0.35em] text-rose-deep/70">
                Discover More
              </span>
              <h2 className="font-display text-4xl font-light text-rose-earth md:text-5xl">
                You might also love
              </h2>
            </div>

            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => {
                const localizedName = item.name as Record<string, string | undefined>;
                const relatedName = localizedName?.[locale] ?? localizedName?.en ?? item.slug;
                const relatedImage =
                  item.images?.find((i) => i.isPrimary) ?? item.images?.[0];
                const relatedImageUrl = getPublicImageUrl(relatedImage?.key);

                return (
                  <div key={item.id} className="group">
                    <Link
                      href={{ pathname: "/shop/[slug]", params: { slug: item.slug } }}
                      className="block"
                    >
                      <div className="relative mb-4 aspect-[3/4] overflow-hidden rounded-sm bg-rose-ivory">
                        {relatedImageUrl ? (
                          <Image
                            src={relatedImageUrl}
                            alt={relatedName}
                            fill
                            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="h-full w-full bg-gradient-to-br from-rose-ivory to-rose-cream" />
                        )}
                      </div>
                      <h3 className="mb-2 font-display text-xl text-rose-earth">
                        {relatedName}
                      </h3>
                      <p className="text-sm font-medium text-rose-deep/70">
                        {formatPrice(item.priceCents ?? 0, item.currency ?? "DZD")}
                      </p>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
