"use client";

import { usePathname, useRouter as useNextRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useRouter as useIntlRouter } from "../lib/navigation";

const ROUTES_TO_PREFETCH = [
  "/shop",
  "/custom",
  "/categories",
  "/best-sellers",
  "/access-denied",
] as const;

function getInternalPathFromEventTarget(target: EventTarget | null) {
  if (!(target instanceof Element)) return null;

  const anchor = target.closest("a[href]") as HTMLAnchorElement | null;
  if (!anchor) return null;
  if (anchor.dataset.noPrefetch === "true") return null;

  const hrefAttr = anchor.getAttribute("href");
  if (!hrefAttr) return null;
  if (hrefAttr.startsWith("#")) return null;
  if (hrefAttr.startsWith("mailto:")) return null;
  if (hrefAttr.startsWith("tel:")) return null;

  let url: URL;
  try {
    url = new URL(hrefAttr, window.location.href);
  } catch {
    return null;
  }

  if (url.origin !== window.location.origin) return null;
  return `${url.pathname}${url.search}`;
}

function shouldStartProgress(event: MouseEvent, target: EventTarget | null) {
  if (event.defaultPrevented) return false;
  if (event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (!(target instanceof Element)) return false;

  const anchor = target.closest("a[href]") as HTMLAnchorElement | null;
  if (!anchor) return false;
  if (anchor.dataset.noProgress === "true") return false;
  if (anchor.hasAttribute("download")) return false;
  if (anchor.target && anchor.target !== "_self") return false;

  const nextPath = getInternalPathFromEventTarget(anchor);
  if (!nextPath) return false;

  const current = `${window.location.pathname}${window.location.search}`;
  return nextPath !== current;
}

export default function NavigationOptimizer() {
  const intlRouter = useIntlRouter();
  const nextRouter = useNextRouter();
  const pathname = usePathname();

  const prefetchedPaths = useRef(new Set<string>());
  const showTimer = useRef<number | null>(null);
  const [showProgress, setShowProgress] = useState(false);

  useEffect(() => {
    const schedule = (callback: () => void) => {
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

    schedule(() => {
      ROUTES_TO_PREFETCH.forEach((route) => {
        try {
          intlRouter.prefetch(route);
        } catch {
          // ignore
        }
      });
    });
  }, [intlRouter]);

  useEffect(() => {
    const maybePrefetch = (event: Event) => {
      const href = getInternalPathFromEventTarget(event.target);
      if (!href) return;
      if (prefetchedPaths.current.has(href)) return;
      prefetchedPaths.current.add(href);

      try {
        nextRouter.prefetch(href);
      } catch {
        // ignore
      }
    };

    document.addEventListener("pointerover", maybePrefetch, { capture: true, passive: true });
    document.addEventListener("focusin", maybePrefetch, { capture: true });
    document.addEventListener("touchstart", maybePrefetch, { capture: true, passive: true });

    return () => {
      document.removeEventListener("pointerover", maybePrefetch, true);
      document.removeEventListener("focusin", maybePrefetch, true);
      document.removeEventListener("touchstart", maybePrefetch, true);
    };
  }, [nextRouter]);

  useEffect(() => {
    if (showTimer.current) {
      window.clearTimeout(showTimer.current);
      showTimer.current = null;
    }
    setShowProgress(false);
  }, [pathname]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!shouldStartProgress(event, event.target)) return;
      if (showTimer.current) window.clearTimeout(showTimer.current);

      showTimer.current = window.setTimeout(() => {
        setShowProgress(true);
      }, 120);
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  return showProgress ? (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px] overflow-hidden bg-transparent">
      <div
        className="h-full w-1/2 bg-rose-earth/70"
        style={{ animation: "flora-nav-indeterminate 1.1s ease-in-out infinite" }}
      />
    </div>
  ) : null;
}
