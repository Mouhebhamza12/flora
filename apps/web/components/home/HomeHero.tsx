import { useTranslations } from "next-intl";
import Image, { type StaticImageData } from "next/image";
import { Link } from "../../lib/navigation";

export default function HomeHero({
  heroBg
}: {
  heroBg: StaticImageData;
}) {
  const t = useTranslations('HomePage');

  return (
    <section className="relative min-h-[100svh] overflow-hidden">
      {/* Background image */}
      <Image
        src={heroBg}
        alt="Vintage garden roses"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />

      {/* Sophisticated overlay */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(135deg,
              rgba(89, 73, 65, 0.75) 0%,
              rgba(89, 73, 65, 0.45) 35%,
              rgba(142, 101, 93, 0.25) 65%,
              transparent 100%
            )
          `
        }}
      />

      {/* Decorative texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}
      />

      <div className="relative mx-auto max-w-6xl px-6 pb-20 pt-32 md:pb-24 md:pt-40">
        <div className="max-w-xl">

          {/* Main headline - romantic and warm */}
          <h1
            className="font-light leading-[1.1] text-rose-ivory mb-6"
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(2.5rem, 8vw, 4.5rem)',
              textShadow: '0 2px 20px rgba(0, 0, 0, 0.3)'
            }}
          >
            {t('headline_prefix')}
            <br />
            <span className="font-medium italic">{t('headline_accent')}</span> {t('headline_suffix')}
          </h1>

          {/* Subheadline - intimate and human */}
          <p
            className="text-base leading-relaxed text-rose-ivory/85 mb-3"
            style={{
              fontFamily: 'var(--font-text)',
              maxWidth: '32rem',
              textShadow: '0 1px 8px rgba(0, 0, 0, 0.3)'
            }}
          >
            {t('description')}
          </p>

          <p
            className="text-sm leading-relaxed text-rose-ivory/70 mb-10"
            style={{
              fontFamily: 'var(--font-text)',
              fontStyle: 'italic',
              maxWidth: '28rem',
              textShadow: '0 1px 8px rgba(0, 0, 0, 0.3)'
            }}
          >
            {t('sub_description')}
          </p>

          {/* CTA buttons */}
          <div className="flex flex-wrap gap-4 mb-12">
            <Link
              href="/shop"
              prefetch
              className="btn-primary btn-ripple group"
              style={{
                animation: 'fadeInUp 0.8s ease 0.3s both'
              }}
            >
              <span>{t('cta_shop')}</span>
              <svg
                className="w-4 h-4 transition-transform group-hover:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>

            <Link
              href="/custom"
              prefetch
              className="btn-secondary btn-ripple"
              style={{
                animation: 'fadeInUp 0.8s ease 0.4s both'
              }}
            >
              {t('cta_custom')}
            </Link>
          </div>

          {/* Soft navigation links */}
          <div
            className="flex flex-wrap gap-x-8 gap-y-3 text-xs text-rose-ivory/60"
            style={{
              fontFamily: 'var(--font-serif)',
              letterSpacing: '0.08em'
            }}
          >
            <a
              href="#about"
              className="transition-all hover:text-rose-ivory hover:tracking-wider duration-300 border-b border-transparent hover:border-rose-ivory/40"
            >
              {t('nav_story')}
            </a>
            <a
              href="#process"
              className="transition-all hover:text-rose-ivory hover:tracking-wider duration-300 border-b border-transparent hover:border-rose-ivory/40"
            >
              {t('nav_process')}
            </a>
            <a
              href="#contact"
              className="transition-all hover:text-rose-ivory hover:tracking-wider duration-300 border-b border-transparent hover:border-rose-ivory/40"
            >
              {t('nav_contact')}
            </a>
          </div>
        </div>

        {/* Decorative element - bottom right */}
        <div
          className="absolute bottom-12 right-12 hidden lg:block"
          style={{
            animation: 'fadeIn 1.2s ease 0.8s both'
          }}
        >
          <div className="relative">
            <div
              className="text-rose-ivory/20 text-[8rem] font-light leading-none"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              &ldquo;
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes scrollPulse {
          0%, 100% {
            opacity: 0.3;
            transform: translateY(0);
          }
          50% {
            opacity: 0.8;
            transform: translateY(8px);
          }
        }
      `}</style>
    </section>
  );
}
