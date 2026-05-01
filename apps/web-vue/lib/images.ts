const defaultApiBase = "http://localhost:4000/api";

type Options = {
  apiBase?: string | null;
  storagePublicUrl?: string | null;
  s3PublicUrl?: string | null;
};

function cleanBase(url?: string | null) {
  return (url ?? "").replace(/\/$/, "");
}

export function getPublicImageUrl(key?: string | null, options: Options = {}) {
  if (!key) return null;
  if (key.startsWith("http://") || key.startsWith("https://")) return key;

  const apiBase = cleanBase(options.apiBase) || defaultApiBase;
  const baseUrl =
    cleanBase(options.storagePublicUrl) ||
    cleanBase(options.s3PublicUrl) ||
    `${apiBase}/storage`;

  const cleanKey = key.replace(/^\/+/, "");
  return `${baseUrl}/${cleanKey}`;
}

