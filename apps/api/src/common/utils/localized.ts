export type LocalizedString = {
  en?: string;
  fr?: string;
  ar?: string;
};

export function getPrimaryText(value: LocalizedString | null | undefined, fallback = ""): string {
  if (!value) return fallback;
  return value.en ?? value.fr ?? value.ar ?? fallback;
}

export function normalizeText(value: string): string {
  return value.toLowerCase().trim();
}
