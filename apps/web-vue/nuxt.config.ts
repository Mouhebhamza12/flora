// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },
  modules: ["@nuxtjs/tailwindcss", "@nuxtjs/i18n"],
  vite: {
    resolve: {
      alias: [{ find: /^unhead$/, replacement: "unhead/legacy" }],
    },
  },
  app: {
    head: {
      title: "Flora",
      meta: [{ name: "viewport", content: "width=device-width, initial-scale=1" }],
    },
  },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000/api",
      storagePublicUrl:
        process.env.NUXT_PUBLIC_STORAGE_PUBLIC_URL?.replace(/\/$/, "") ?? "",
      s3PublicUrl: process.env.NUXT_PUBLIC_S3_PUBLIC_URL?.replace(/\/$/, "") ?? "",
    },
  },
  i18n: {
    strategy: "prefix_except_default",
    defaultLocale: "en",
    lazy: true,
    langDir: "locales",
    locales: [
      { code: "en", iso: "en-US", file: "en.json", name: "English", dir: "ltr" },
      { code: "fr", iso: "fr-FR", file: "fr.json", name: "Français", dir: "ltr" },
      { code: "ar", iso: "ar", file: "ar.json", name: "العربية", dir: "rtl" },
    ],
    detectBrowserLanguage: false,
  },
});
