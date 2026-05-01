"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

type Props = {
  locale: string;
  slugs: string[];
  limit?: number;
};

const defaultPrefetchLimit = 6;

function scheduleIdle(callback: () => void) {
  const requestIdleCallback = (
    window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void;
    }
  ).requestIdleCallback;

  if (typeof requestIdleCallback === "function") {
    requestIdleCallback(callback, { timeout: 1500 });
    return;
  }

  window.setTimeout(callback, 250);
}

export default function ShopPrefetch({ locale, slugs, limit = defaultPrefetchLimit }: Props) {
  const router = useRouter();
  const didRun = useRef(false);

  useEffect(() => {
    if (didRun.current) return;
    didRun.current = true;

    scheduleIdle(() => {
      const prefix = locale === "en" ? "" : `/${locale}`;
      const unique = Array.from(new Set(slugs)).filter(Boolean).slice(0, limit);

      unique.forEach((slug) => {
        try {
          router.prefetch(`${prefix}/shop/${slug}`);
          router.prefetch(`${prefix}/order/${slug}`);
        } catch {
          // ignore
        }
      });
    });
  }, [limit, locale, router, slugs]);

  return null;
}

