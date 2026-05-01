"use client";

import { Link } from "../../lib/navigation";
import { useTranslations } from "next-intl";
import signatureLogo from "../../app/assets/images/florasignature.png";

export default function HomeFooter() {
  const t = useTranslations('Footer');

  return (
    <footer id="contact" className="border-t border-flora-deep/10 bg-white/50 py-12">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          <div className="max-w-sm">
            <div
              className="h-12 w-32 bg-flora-deep"
              style={{
                maskImage: `url(${signatureLogo.src})`,
                maskSize: 'contain',
                maskRepeat: 'no-repeat',
                maskPosition: 'left center',
                WebkitMaskImage: `url(${signatureLogo.src})`,
                WebkitMaskSize: 'contain',
                WebkitMaskRepeat: 'no-repeat',
                WebkitMaskPosition: 'left center',
              }}
              role="img"
              aria-label="Flora Signature"
            />
            <p className="mt-4 text-sm leading-relaxed text-flora-muted/80">
              {t('tagline')}
            </p>
          </div>

          <div className="flex gap-10 md:gap-20">
            <div>
              <p className="font-display text-base font-medium text-flora-deep">{t('explore')}</p>
              <div className="mt-4 grid gap-2 text-sm text-flora-muted/80">
                <Link
                  href="/shop"
                  prefetch
                  className="w-fit transition-colors hover:text-flora-deep hover:underline hover:underline-offset-4"
                >
                  {t('shop_bouquets')}
                </Link>
                <Link
                  href="/custom"
                  prefetch
                  className="w-fit transition-colors hover:text-flora-deep hover:underline hover:underline-offset-4"
                >
                  {t('custom_order')}
                </Link>
                <a
                  href="#about"
                  className="w-fit transition-colors hover:text-flora-deep hover:underline hover:underline-offset-4"
                >
                  {t('about_us')}
                </a>
              </div>
            </div>

            <div>
              <p className="font-display text-base font-medium text-flora-deep">{t('contact')}</p>
              <div className="mt-4 grid gap-2 text-sm text-flora-muted/80">
                <a
                  className="w-fit transition-colors hover:text-flora-deep hover:underline hover:underline-offset-4"
                  href="mailto:contact@flora.dz"
                >
                  contact@flora.dz
                </a>
                <a
                  className="w-fit transition-colors hover:text-flora-deep hover:underline hover:underline-offset-4"
                  href="tel:+213000000000"
                >
                  +213 000 000 000
                </a>
                <p className="mt-2 text-flora-muted/60">{t('location')}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-flora-deep/10 pt-6 text-xs text-flora-muted/60 md:flex-row">
          <p>© {new Date().getFullYear()} {t('copyright')}</p>
          <div className="flex gap-6">
            <Link href="/terms" className="hover:text-flora-deep">
              {t('terms')}
            </Link>
            <Link href="/privacy" className="hover:text-flora-deep">
              {t('privacy')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
