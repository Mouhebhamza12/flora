"use client";

import { useEffect, useState } from "react";
import HomeNavbar from "./home/HomeNavbar";

export default function LayoutHeader() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setIsScrolled(window.scrollY > 8);
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return <HomeNavbar isScrolled={isScrolled} />;
}
