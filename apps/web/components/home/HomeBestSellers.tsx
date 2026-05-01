import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Link } from "../../lib/navigation";
import { useTranslations } from "next-intl";
import p1 from "../../app/assets/images/p1.png";
import p2 from "../../app/assets/images/p2.png";
import p3 from "../../app/assets/images/p3.png";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1],
      delay,
    },
  }),
};

const products = [
  {
    id: 1,
    name: "Lumiere Pearl",
    price: "12,000 DA",
    image: p1,
    slug: "lumiere-pearl",
  },
  {
    id: 2,
    name: "Amour Eternel",
    price: "14,500 DA",
    image: p2,
    slug: "amour-eternel",
  },
  {
    id: 3,
    name: "Soft Reverie",
    price: "9,800 DA",
    image: p3,
    slug: "soft-reverie",
  },
  {
    id: 4,
    name: "Velvet Night",
    price: "15,000 DA",
    image: p1,
    slug: "velvet-night",
  },
  {
    id: 5,
    name: "Golden Hour",
    price: "11,500 DA",
    image: p2,
    slug: "golden-hour",
  },
];

export default function HomeBestSellers() {
  const t = useTranslations("BestSellers");
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % products.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const ProductItem = ({ product, index, isMobile = false }: { product: typeof products[0], index: number, isMobile?: boolean }) => (
    <motion.div
      initial={isMobile ? { opacity: 0, x: 10 } : "hidden"}
      animate={isMobile ? { opacity: 1, x: 0 } : "visible"}
      exit={isMobile ? { opacity: 0, x: -10 } : undefined}
      whileInView={!isMobile ? "visible" : undefined}
      viewport={{ once: true, margin: "-50px" }}
      variants={!isMobile ? fadeUp : undefined}
      custom={!isMobile ? index * 0.1 : undefined}
      className={`group flex flex-col items-center text-center ${isMobile ? 'w-full' : ''}`}
    >
      <Link
        href={{
          pathname: "/shop/[slug]",
          params: { slug: product.slug },
        }}
        className="relative mb-6 aspect-[3/4] w-full overflow-hidden rounded-sm bg-rose-ivory shadow-sm transition-shadow hover:shadow-md"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="rounded-full bg-white/95 px-6 py-3 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-rose-earth backdrop-blur-sm shadow-sm">
            {t("view_details")}
          </span>
        </div>
      </Link>

      <h3 className="mb-1.5 font-display text-xl text-rose-earth md:text-2xl">
        <Link
          href={{
            pathname: "/shop/[slug]",
            params: { slug: product.slug },
          }}
          className="hover:text-rose-deep transition-colors"
        >
          {product.name}
        </Link>
      </h3>
      <p className="text-xs font-semibold uppercase tracking-widest text-rose-deep/60">
        {product.price}
      </p>
    </motion.div>
  );

  return (
    <section id="bestsellers" className="py-24 px-6 md:py-32 bg-rose-cream/20">
      <div className="mx-auto w-full max-w-[98%]">
        {/* Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeUp}
          className="mb-20 text-center"
        >
          <span className="inline-block mb-4 text-[0.7rem] font-bold uppercase tracking-[0.4em] text-rose-deep/70">
            {t("section_title")}
          </span>
          <h2 className="font-display text-4xl font-light text-rose-earth md:text-5xl lg:text-6xl tracking-tight">
            {t("headline")}
          </h2>
        </motion.div>

        {/* Mobile Carousel (swaps automatically) */}
        <div className="sm:hidden relative h-[540px] w-full max-w-[320px] mx-auto overflow-hidden">
          <AnimatePresence mode="wait">
            <ProductItem
              key={products[currentIndex].id}
              product={products[currentIndex]}
              index={currentIndex}
              isMobile={true}
            />
          </AnimatePresence>

          {/* Progress Dots */}
          <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-2 pointer-events-none">
            {products.map((_, idx) => (
              <div
                key={idx}
                className={`h-1 rounded-full transition-all duration-500 ${idx === currentIndex ? "bg-rose-deep w-8" : "bg-rose-deep/10 w-4"
                  }`}
              />
            ))}
          </div>
        </div>

        {/* Desktop Grid */}
        <div className="hidden sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 xl:gap-8 justify-center">
          {products.map((product, index) => (
            <ProductItem key={product.id} product={product} index={index} />
          ))}
        </div>

        {/* Footer Link */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeUp}
          className="mt-20 text-center"
        >
          <Link
            href="/shop"
            className="group inline-flex items-center gap-3 text-[0.7rem] font-bold uppercase tracking-[0.25em] text-rose-deep transition-all hover:tracking-[0.35em]"
          >
            <span className="border-b border-rose-deep/30 pb-0.5 group-hover:border-rose-deep transition-colors">
              {t("view_all")}
            </span>
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
