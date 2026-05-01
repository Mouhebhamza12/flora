"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useTranslations } from "next-intl";
import aboutus1 from "../../app/assets/images/aboutus.jpg";
import aboutus2 from "../../app/assets/images/aboutus1.jpg";
import aboutus3 from "../../app/assets/images/aboutus2.jpg";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 1.0,
      ease: [0.22, 1, 0.36, 1],
      delay
    }
  })
};

const imageReveal = {
  hidden: { opacity: 0, scale: 0.98 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 1.2, ease: "easeOut" }
  }
};

export default function HomeAbout() {
  const t = useTranslations('About');

  return (
    <section id="about" className="flex flex-col gap-24 py-24 md:cursor-none-hidden">

      {/* Header */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        variants={fadeUp}
        className="mx-auto max-w-4xl text-center px-6"
      >
        <span className="inline-block mb-4 text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-rose-deep/80">
          {t('section_title')}
        </span>
        <h2 className="font-display text-4xl font-light leading-tight text-rose-earth md:text-5xl lg:text-6xl">
          {t('headline')} <br className="hidden md:block" />
          <span className="italic text-rose-deep">{t('headline_accent')}</span>.
        </h2>
      </motion.div>

      {/* SECTION 1: Image Left, Text Right */}
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-6 md:grid-cols-2 md:items-center">
        {/* Image */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={imageReveal}
          className="relative aspect-[4/5] w-full overflow-hidden rounded-sm md:order-1"
        >
          <Image
            src={aboutus1}
            alt="Woman outdoors with flowers"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </motion.div>

        {/* Text */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="md:order-2 md:pl-12"
        >
          <motion.h2
            variants={fadeUp}
            className="mb-8 font-display text-3xl font-light leading-tight text-rose-earth md:text-4xl"
          >
            {t('section1_title')}
          </motion.h2>
          <motion.p
            variants={fadeUp}
            custom={0.2}
            className="text-lg leading-relaxed text-rose-earth/80"
          >
            {t('section1_text')}
          </motion.p>
        </motion.div>
      </div>


      {/* SECTION 2: Text Left, Image Right */}
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-6 md:grid-cols-2 md:items-center">
        {/* Image (Right on Desktop, Top on Mobile) */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={imageReveal}
          className="relative aspect-[4/5] w-full overflow-hidden rounded-sm md:order-2"
        >
          <Image
            src={aboutus2}
            alt="Woman arranging flowers indoors"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </motion.div>

        {/* Text (Left on Desktop, Bottom on Mobile) */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="md:order-1 md:pr-12"
        >
          <motion.h2
            variants={fadeUp}
            className="mb-8 font-display text-3xl font-light leading-tight text-rose-earth md:text-4xl"
          >
            {t('section2_title')}
          </motion.h2>
          <motion.p
            variants={fadeUp}
            custom={0.2}
            className="text-lg leading-relaxed text-rose-earth/80"
          >
            {t('section2_text')}
          </motion.p>
        </motion.div>
      </div>


      {/* SECTION 3: Image Left, Text Right */}
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-6 md:grid-cols-2 md:items-center">
        {/* Image */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={imageReveal}
          className="relative aspect-[4/5] w-full overflow-hidden rounded-sm md:order-1"
        >
          <Image
            src={aboutus3}
            alt="Domestic interior with flowers"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </motion.div>

        {/* Text */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="md:order-2 md:pl-12"
        >
          <motion.h2
            variants={fadeUp}
            className="mb-8 font-display text-3xl font-light leading-tight text-rose-earth md:text-4xl"
          >
            {t('section3_title')}
          </motion.h2>
          <motion.p
            variants={fadeUp}
            custom={0.2}
            className="text-lg leading-relaxed text-rose-earth/80"
          >
            {t('section3_text')}
          </motion.p>
        </motion.div>
      </div>

    </section>
  );
}
