import { notFound } from "next/navigation";
import { getRequestConfig, type GetRequestConfigParams } from "next-intl/server";

// Can be imported from a shared config
export const locales = ["en", "fr", "ar"];

// Keep using the `locale` parameter for now (deprecated but supported).
// Return `locale` so next-intl can persist it across navigation.
export default getRequestConfig(async (ctx: GetRequestConfigParams) => {
  const locale = (await ctx.requestLocale) ?? ctx.locale;

  if (!locale) notFound();

  // Validate that the incoming `locale` parameter is valid
  if (!locales.includes(locale)) notFound();

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default,
  };
});
