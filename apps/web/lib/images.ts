const storagePublicUrl = process.env.NEXT_PUBLIC_STORAGE_PUBLIC_URL?.replace(/\/$/, "");
const s3PublicUrl = process.env.NEXT_PUBLIC_S3_PUBLIC_URL?.replace(/\/$/, "");
const proxyStorageBase = "/api/public/proxy/storage";

export function getPublicImageUrl(key?: string | null) {
  if (!key) return null;
  if (key.startsWith("http://") || key.startsWith("https://")) return key;
  const cleanKey = key.replace(/^\/+/, "");
  const baseUrl = storagePublicUrl ?? s3PublicUrl ?? proxyStorageBase;
  return `${baseUrl}/${cleanKey}`;
}
