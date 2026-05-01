"use client";

import { Link } from "../lib/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { addItem } from "../lib/cart";

type AddToCartButtonProps = {
  id: string;
  slug: string;
  name: string;
  priceCents: number;
};

export default function AddToCartButton({
  id,
  slug,
  name,
  priceCents
}: AddToCartButtonProps) {
  const [added, setAdded] = useState(false);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      <button
        type="button"
        className="btn-primary"
        onClick={() => {
          addItem({ id, slug, name, priceCents });
          setAdded(true);
          setOpen(true);
          setTimeout(() => setAdded(false), 1200);
        }}
      >
        {added ? "Added" : "Add to cart"}
      </button>

      {open &&
        mounted &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-flora-deep/40 p-6 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          >
            <div
              className="w-full max-w-md rounded-[28px] border border-flora-deep/10 bg-white/95 p-6 text-flora-muted shadow-bloom"
              onClick={(event) => event.stopPropagation()}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-flora-deep/70">
                Added to cart
              </p>
              <h3 className="mt-3 font-display text-2xl font-semibold text-flora-deep">
                {name}
              </h3>
              <p className="mt-2 text-sm text-flora-muted/80">
                Item added successfully.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/checkout" className="btn-primary">
                  Go to checkout
                </Link>
                <Link href="/shop" className="btn-secondary" onClick={() => setOpen(false)}>
                  Browse more items
                </Link>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
