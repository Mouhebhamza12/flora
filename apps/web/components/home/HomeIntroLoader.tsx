"use client";

import { motion } from "framer-motion";
import signatureLogo from "../../app/assets/images/florasignature.png";

export default function HomeIntroLoader({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-flora-lavender text-flora-soft"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: reducedMotion ? 0 : 0.25 } }}
    >
      <motion.div
        layoutId="flora-logo"
        className="flex w-[min(90vw,32rem)] flex-col items-center justify-center text-center"
        initial={{ scale: 1.04 }}
        animate={{ scale: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.45, ease: "easeOut" }}
      >
        <div
          className="h-32 w-full bg-flora-soft"
          style={{
            maskImage: `url(${signatureLogo.src})`,
            maskSize: 'contain',
            maskRepeat: 'no-repeat',
            maskPosition: 'center',
            WebkitMaskImage: `url(${signatureLogo.src})`,
            WebkitMaskSize: 'contain',
            WebkitMaskRepeat: 'no-repeat',
            WebkitMaskPosition: 'center',
          }}
          role="img"
          aria-label="Flora Signature"
        />
        <motion.p
          className="mt-2 w-full text-center text-[0.65rem] font-medium uppercase tracking-[0.5em] text-flora-soft/90 italic"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reducedMotion ? 0 : 0.15, duration: 0.35 }}
        >
          Boutique de mariage
        </motion.p>
      </motion.div>
    </motion.div>
  );
}

