import type { Metadata } from "next";
import {
  Fraunces,
  Noto_Sans_Arabic,
  Plus_Jakarta_Sans,
} from "next/font/google"; // Keep fonts if needed, or move to root layout?
// Actually, fonts should be loaded once. If root layout has them, we might duplicate?
// But root layout is just a shell now. localized layout handles the <html> tag?
// Next.js recommmends root layout has <html>.
// If I made root layout pass-through, it should NOT have <html>.
// My previous write_to_file for root layout had:
// export default function RootLayout({ children }) { return children; }
// So this localized layout MUST have <html>.

// ... imports ...
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import "../globals.css"; // Check path

import { locales } from "../../i18n";
import NavigationOptimizer from "../../components/NavigationOptimizer";

export function generateStaticParams() {
  return locales.map((locale: string) => ({ locale }));
}

const fraunces = Fraunces({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  preload: true,
});

const jakarta = Plus_Jakarta_Sans({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
  preload: true,
});

const notoSansArabic = Noto_Sans_Arabic({
  weight: ["400", "700"], // Reduced weights for Arabic to only what's likely needed
  subsets: ["arabic"],
  variable: "--font-ar",
  display: "swap",
  preload: false, // Don't preload Arabic unless it's the current locale? Next.js handles this per-route.
});

export const metadata: Metadata = {
  title: "Flora | Wedding Florals",
  description:
    "Elegant wedding bouquets, curated arrangements, and custom florals crafted by Flora.",
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
};

export default async function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  setRequestLocale(locale);
  const messages = await getMessages();

  const isArabic = locale === "ar";
  const dir = isArabic ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={dir}
      className={`h-full ${fraunces.variable} ${jakarta.variable} ${notoSansArabic.variable}`}
    >
      <body className="min-h-full bg-rose-cream font-body text-flora-muted antialiased">
        <NextIntlClientProvider messages={messages}>
          <NavigationOptimizer />
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
