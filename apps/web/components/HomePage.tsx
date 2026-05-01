"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, LayoutGroup, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import heroBg from "../app/assets/images/herobg.jpg";

// Critical components
import HomeHero from "./home/HomeHero";
import HomeIntroLoader from "./home/HomeIntroLoader";
import HomeNavbar from "./home/HomeNavbar";

// Lazy-loaded components (below the fold)
const HomeAbout = dynamic(() => import("./home/HomeAbout"), { ssr: true });
const HomeOfferings = dynamic(() => import("./home/HomeOfferings"), { ssr: true });
const HomeBestSellers = dynamic(() => import("./home/HomeBestSellers"), { ssr: true });
const HomeFollowUs = dynamic(() => import("./home/HomeFollowUs"), { ssr: true });
const HomeFooter = dynamic(() => import("./home/HomeFooter"), { ssr: true });

export default function HomePage() {
  const shouldReduceMotion = useReducedMotion();
  const [introComplete, setIntroComplete] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const lastScroll = useRef(0);

  useEffect(() => {
    const duration = shouldReduceMotion ? 0 : 800;
    const timer = window.setTimeout(() => setIntroComplete(true), duration);
    return () => window.clearTimeout(timer);
  }, [shouldReduceMotion]);

  useEffect(() => {
    let ticking = false;
    let lastIsScrolled = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const current = window.scrollY;
        const nextIsScrolled = current > 12;
        if (nextIsScrolled !== lastIsScrolled) {
          lastIsScrolled = nextIsScrolled;
          setIsScrolled(nextIsScrolled);
        }
        lastScroll.current = current;
        ticking = false;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <LayoutGroup>
      <main className="relative min-h-screen overflow-hidden text-flora-muted">
        <AnimatePresence>
          {!introComplete && (
            <HomeIntroLoader reducedMotion={Boolean(shouldReduceMotion)} />
          )}
        </AnimatePresence>

        <HomeNavbar isScrolled={isScrolled} />
        <HomeHero heroBg={heroBg} />
        <HomeAbout />
        <HomeOfferings />
        <HomeBestSellers />
        <HomeFollowUs />
        <HomeFooter />
      </main>
    </LayoutGroup>
  );
}
