import type { LocalizedString } from "./types";

export type LocaleCode = "en" | "fr" | "ar";
export type LegacyLanguageCode = "EN" | "FR" | "AR";
export type LanguageCode = LocaleCode | LegacyLanguageCode;

export function getLocalizedText(
  value: LocalizedString | null | undefined,
  language: LanguageCode = "FR",
  fallback = "",
) {
  if (!value) return fallback;

  const normalized = String(language).toLowerCase() as LocaleCode;

  if (normalized === "en") return value.en ?? value.fr ?? value.ar ?? fallback;
  if (normalized === "ar") return value.ar ?? value.fr ?? value.en ?? fallback;
  return value.fr ?? value.en ?? value.ar ?? fallback;
}
