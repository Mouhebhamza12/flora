import { getPublicImageUrl } from "~/lib/images";

export function useImageUrls() {
  const config = useRuntimeConfig();

  const apiBase = config.public.apiBase as string | undefined;
  const storagePublicUrl = config.public.storagePublicUrl as string | undefined;
  const s3PublicUrl = config.public.s3PublicUrl as string | undefined;

  function publicUrl(key?: string | null) {
    return getPublicImageUrl(key, { apiBase, storagePublicUrl, s3PublicUrl });
  }

  return { publicUrl };
}

