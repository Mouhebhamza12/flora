"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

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

export default function HomeFollowUs() {
    const t = useTranslations('FollowUs');

    return (
        <section className="pt-0 pb-24 px-6 text-center">
            <div className="mx-auto max-w-4xl">
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-50px" }}
                    variants={fadeUp}
                >
                    <span className="inline-block mb-6 text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-rose-deep/80">
                        {t('section_title')}
                    </span>
                    <h2 className="mb-6 font-display text-4xl font-light text-rose-earth md:text-5xl">
                        {t('headline')}
                    </h2>
                    <p className="mx-auto mb-10 max-w-lg text-lg text-rose-earth/70 leading-relaxed">
                        {t('description')}
                    </p>

                    <a
                        href="https://www.instagram.com/ra._moda?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-12 items-center justify-center rounded-full bg-rose-earth px-8 text-sm font-semibold uppercase tracking-widest text-rose-ivory transition-transform hover:scale-105 active:scale-95"
                    >
                        {t('cta')}
                    </a>
                </motion.div>
            </div>
        </section>
    );
}
