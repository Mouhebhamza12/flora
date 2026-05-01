"use client";

import { useEffect, useMemo, useState } from "react";
import { Link } from "../../lib/navigation";
import { getPublicImageUrl } from "../../lib/images";
import { getProducts } from "../../lib/api";
import type { Product } from "../../lib/types";
import { ProductGridSkeleton } from "../skeletons/ProductSkeleton";
import Image from "next/image";
import { getCached, setCached } from "../../lib/client-cache";

type ProductItem = {
  id: string;
  name: string;
  slug: string;
  priceCents: number;
  currency: string;
  tag: string;
  tone: string;
  imageUrl: string | null;
};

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

const fallbackProducts = [
  { slug: "lumiere-pearl", priceCents: 3000, tag: "Best seller" },
  { slug: "amour-eternel", priceCents: 3000, tag: "New" },
  { slug: "soft-reverie", priceCents: 3000, tag: "Best seller" },
  { slug: "rose-atelier", priceCents: 3000, tag: "Limited" },
  { slug: "moonlit-silk", priceCents: 3000, tag: "New" },
  { slug: "fleur-royale", priceCents: 3000, tag: "Best seller" },
  { slug: "lavande-muse", priceCents: 3000, tag: "New" },
  { slug: "noor-blush", priceCents: 3000, tag: "Best seller" },
];

function formatPrice(amount: number, currency = "DZD") {
  return new Intl.NumberFormat("fr-DZ", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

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

export default function ProductListClient({ locale }: { locale: string }) {
  const [items, setItems] = useState<ProductItem[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    const cached = getCached<Product[]>("/products");
    if (cached?.length) {
      const mapped: ProductItem[] = cached.slice(0, 50).map((product, index) => {
        const primary =
          product.images?.find((image) => image.isPrimary) ?? product.images?.[0];

        const name =
          (product.name as Record<string, string | undefined>)[locale] ??
          product.name?.en ??
          product.slug ??
          `Bouquet ${index + 1}`;

        return {
          id: product.id ?? `fallback-${index}`,
          name,
          slug: product.slug,
          priceCents: product.priceCents ?? 3000,
          currency: product.currency ?? "DZD",
          tag:
            product.tags?.[0]?.tag?.name ??
            (product.isAvailable ? "Available" : "Unavailable"),
          tone: productTones[index % productTones.length],
          imageUrl: getPublicImageUrl(primary?.key) ?? null,
        };
      });
      setItems(mapped);
      setLoading(false);
      return () => {
        mounted = false;
      };
    }

    scheduleIdle(() => {
      getProducts()
        .then((data) => {
          if (!mounted) return;
          const list = data.items.slice(0, 50);
          setCached("/products", data.items);

          const mapped: ProductItem[] = list.map((product, index) => {
            const primary =
              product.images?.find((image) => image.isPrimary) ??
              product.images?.[0];

            const name =
              (product.name as Record<string, string | undefined>)[locale] ??
              product.name?.en ??
              product.slug ??
              `Bouquet ${index + 1}`;

            return {
              id: product.id ?? `fallback-${index}`,
              name,
              slug: product.slug,
              priceCents: product.priceCents ?? 3000,
              currency: product.currency ?? "DZD",
              tag:
                product.tags?.[0]?.tag?.name ??
                (product.isAvailable ? "Available" : "Unavailable"),
              tone: productTones[index % productTones.length],
              imageUrl: getPublicImageUrl(primary?.key) ?? null,
            };
          });
          setItems(mapped);
        })
        .catch(() => {
          if (!mounted) return;
          const mapped = fallbackProducts.map((product, index) => ({
            id: `fallback-${index}`,
            name: `Bouquet ${index + 1}`,
            slug: product.slug,
            priceCents: product.priceCents,
            currency: "DZD",
            tag: product.tag,
            tone: productTones[index % productTones.length],
            imageUrl: null,
          }));
          setItems(mapped);
        })
        .finally(() => {
          if (!mounted) return;
          setLoading(false);
        });
    });

    return () => {
      mounted = false;
    };
  }, [locale]);

  const content = useMemo(() => {
    if (!items) return null;
    return (
      <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((product) => (
          <div key={product.id} className="group flex flex-col items-center text-center">
            <Link
              href={{ pathname: "/shop/[slug]", params: { slug: product.slug } }}
              className="relative mb-6 block aspect-[3/4] w-full overflow-hidden rounded-sm bg-rose-ivory"
            >
              <div className="absolute top-4 left-4 z-10">
                <span className="inline-block rounded-sm bg-white/90 px-3 py-1.5 text-[0.55rem] font-semibold uppercase tracking-[0.2em] text-rose-earth backdrop-blur-sm">
                  {product.tag}
                </span>
              </div>

              {product.imageUrl ? (
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="h-full w-full opacity-80 transition-transform duration-700 group-hover:scale-105" style={{
                  backgroundImage: `radial-gradient(circle at 25% 20%, ${product.tone}, transparent 55%), radial-gradient(circle at 70% 80%, rgba(255,255,255,0.9), transparent 55%), linear-gradient(180deg, rgba(255,255,255,0.85), rgba(244,238,248,0.75))`,
                }} />
              )}
            </Link>

            <h3 className="mb-2 font-display text-2xl text-rose-earth">
              <Link href={{ pathname: "/shop/[slug]", params: { slug: product.slug } }}>{product.name}</Link>
            </h3>
            <p className="mb-6 text-sm font-medium text-rose-deep/80 tracking-wide">
              {formatPrice(product.priceCents, product.currency)}
            </p>

            <div className="flex w-full flex-col gap-3 px-4">
              <Link
                href={{ pathname: "/order/[slug]", params: { slug: product.slug } }}
                prefetch
                className="inline-flex w-full items-center justify-center rounded-sm bg-rose-earth py-3 text-xs font-semibold uppercase tracking-widest text-rose-ivory transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Request
              </Link>
              <Link
                href={{ pathname: "/shop/[slug]", params: { slug: product.slug } }}
                className="inline-flex w-full items-center justify-center rounded-sm border border-rose-deep/20 py-3 text-xs font-semibold uppercase tracking-widest text-rose-earth transition-colors hover:border-rose-deep/50 hover:bg-rose-deep/5"
              >
                View Details
              </Link>
            </div>
          </div>
        ))}
      </div>
    );
  }, [items]);

  return (
    <section>{loading && !items ? <ProductGridSkeleton /> : content}</section>
  );
}
