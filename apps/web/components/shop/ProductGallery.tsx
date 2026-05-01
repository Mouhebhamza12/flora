"use client";

import { useEffect, useMemo, useState } from "react";
import NextImage from "next/image";
import { getPublicImageUrl } from "../../lib/images";

type GalleryImage = {
  id: string;
  key: string;
  alt?: string | null;
  isPrimary?: boolean | null;
};

export default function ProductGallery({
  images,
  name,
}: {
  images: GalleryImage[];
  name: string;
}) {
  const items = useMemo(() => {
    return (images ?? []).slice(0, 5).map((image) => ({
      id: image.id,
      url: getPublicImageUrl(image.key),
      alt: image.alt ?? name,
      isPrimary: Boolean(image.isPrimary),
    }));
  }, [images, name]);

  const primaryUrl = useMemo(() => {
    const primary = items.find((item) => item.isPrimary && item.url)?.url;
    return primary ?? items[0]?.url ?? null;
  }, [items]);

  const [selectedUrl, setSelectedUrl] = useState<string | null>(primaryUrl);

  useEffect(() => {
    setSelectedUrl(primaryUrl);
  }, [primaryUrl]);

  function preload(src?: string | null) {
    if (!src) return;
    const img = new Image();
    img.src = src;
  }

  return (
    <>
      <div className="relative mt-20 aspect-[4/5] w-full max-w-2xl overflow-hidden rounded-sm shadow-2xl lg:mx-auto">
        {selectedUrl ? (
          <NextImage
            src={selectedUrl}
            alt={name}
            fill
            priority={selectedUrl === primaryUrl}
            sizes="(min-width: 1024px) 42rem, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-rose-ivory via-rose-cream to-rose-blush/50" />
        )}
      </div>

      {items.length > 1 && (
        <div className="mt-8 flex justify-center gap-4">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onPointerEnter={() => preload(item.url)}
              onTouchStart={() => preload(item.url)}
              onClick={() => {
                preload(item.url);
                setSelectedUrl(item.url);
              }}
              className={`h-20 w-20 overflow-hidden rounded-sm border-2 transition ${
                selectedUrl === item.url
                  ? "border-rose-deep"
                  : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              {item.url ? (
                <NextImage
                  src={item.url}
                  alt={item.alt}
                  width={80}
                  height={80}
                  sizes="80px"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-rose-cream" />
              )}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
