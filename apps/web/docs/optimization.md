Performance & caching recommendations

Summary

- Move interactive chrome (header, cart, language) to a persistent client component so App Router doesn't re-render the whole UI on navigation.
- Prefer client-driven data fetching for non-SEO-critical lists/details to show shell immediately and fetch async.
- Use caching layers: CDN for images, Cache-Control headers for API responses, and client-side caching (SWR/React Query or simple in-memory cache).

API caching examples (recommended headers)

- Short TTL with stale-while-revalidate for product lists (keeps UI responsive while revalidating in background):

  Cache-Control: public, max-age=60, stale-while-revalidate=300

- For product detail pages that rarely change:

  Cache-Control: public, max-age=300, stale-while-revalidate=600

Images

- Serve images via CDN and set long immutable caching for image assets served from your /\_next/static or CDN.

  Cache-Control: public, max-age=31536000, immutable

Next.js settings

- When fetching server-side, use built-in `fetch(url, { next: { revalidate: 60 }})` for ISR-like caching.
- Avoid `no-store` on endpoints that can be cached.

Client-side

- Use SWR or React Query for background revalidation and caching. If you prefer no extra deps, there is a simple in-memory cache in `lib/client-cache.ts`.

Install SWR:

```bash
cd apps/web
npm install swr
```

Gallery images

- Add LQIP (blurDataURL) during image processing/build step for instant perceived swaps.
- Preload on pointerenter/touchstart for likely navigation.
