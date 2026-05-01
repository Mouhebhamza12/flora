"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Link } from "../../lib/navigation";
import { useTranslations } from "next-intl";
import customImg from "../../app/assets/images/custom.jpg";
import premadeImg from "../../app/assets/images/premade.jpg";

const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: (delay = 0) => ({
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.8,
            ease: [0.22, 1, 0.36, 1],
            delay
        }
    })
};

export default function HomeOfferings() {
    const t = useTranslations('Offerings');

    return (
        <section id="offerings" className="pb-24 px-6 md:pb-32">
            <div className="mx-auto max-w-6xl">
                {/* Header */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-50px" }}
                    variants={fadeUp}
                    className="mb-16 text-center"
                >
                    <span className="inline-block mb-4 text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-rose-deep/80">
                        {t('section_title')}
                    </span>
                    <h2 className="mb-6 font-display text-4xl font-light text-rose-earth md:text-5xl">
                        {t('headline')}
                    </h2>
                    <p className="mx-auto max-w-xl text-lg text-rose-earth/80 leading-relaxed">
                        {t('description')}
                    </p>
                </motion.div>

                <div className="grid gap-6 md:grid-cols-2">

                    {/* Card 1: Pre-made */}
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-50px" }}
                        variants={fadeUp}
                        custom={0.1}
                        className="group relative aspect-square w-full overflow-hidden rounded-sm"
                    >
                        <Image
                            src={premadeImg}
                            alt="Pre-made bouquets"
                            fill
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                            sizes="(max-width: 768px) 100vw, 50vw"
                        />
                        <div className="absolute inset-0 bg-black/20 transition-colors duration-500 group-hover:bg-black/30" />

                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
                            <span className="mb-4 inline-block h-px w-12 bg-white/60" />
                            <h3 className="font-display text-3xl md:text-4xl lg:text-5xl text-white mb-4 tracking-wide">
                                {t('curated_title')}
                            </h3>
                            <p className="max-w-xs text-sm text-white/90 uppercase tracking-[0.2em] mb-8 font-light">
                                {t('curated_subtitle')}
                            </p>
                            <Link
                                href="/shop"
                                className="rounded-full border border-white/40 bg-white/10 px-8 py-3 text-xs font-semibold uppercase tracking-widest text-white backdrop-blur-sm transition-all hover:bg-white hover:text-rose-earth"
                            >
                                {t('curated_cta')}
                            </Link>
                        </div>
                    </motion.div>

                    {/* Card 2: Custom */}
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-50px" }}
                        variants={fadeUp}
                        custom={0.2}
                        className="group relative aspect-square w-full overflow-hidden rounded-sm"
                    >
                        <Image
                            src={customImg}
                            alt="Custom bouquets"
                            fill
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                            sizes="(max-width: 768px) 100vw, 50vw"
                        />
                        {/* Overlay */}
                        <div className="absolute inset-0 bg-black/20 transition-colors duration-500 group-hover:bg-black/30" />

                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
                            <span className="mb-4 inline-block h-px w-12 bg-white/60" />
                            <h3 className="font-display text-3xl md:text-4xl lg:text-5xl text-white mb-4 tracking-wide">
                                {t('custom_title')}
                            </h3>
                            <p className="max-w-xs text-sm text-white/90 uppercase tracking-[0.2em] mb-8 font-light">
                                {t('custom_subtitle')}
                            </p>
                            <Link
                                href="/custom"
                                className="rounded-full border border-white/40 bg-white/10 px-8 py-3 text-xs font-semibold uppercase tracking-widest text-white backdrop-blur-sm transition-all hover:bg-white hover:text-rose-earth"
                            >
                                {t('custom_cta')}
                            </Link>
                        </div>
                    </motion.div>

                </div>
            </div>
        </section>
    );
}
