import { Link } from "../../../lib/navigation";
import { getTranslations } from "next-intl/server";
import CustomRequestForm from "../../../components/CustomRequestForm";

export default async function CustomOrderPage() {
  const t = await getTranslations("Custom");
  return (
    <main className="relative min-h-screen overflow-hidden text-flora-muted">
      <div className="pointer-events-none absolute -left-24 top-20 h-[28rem] w-[28rem] rounded-full bg-flora-lilac/35 blur-[150px]" />
      <div className="pointer-events-none absolute -right-24 top-10 h-[30rem] w-[30rem] rounded-full bg-flora-lavender/25 blur-[160px]" />

      <section className="mx-auto max-w-7xl px-6 pb-24 pt-16">
        <nav className="mb-12 text-center text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-flora-muted/70">
          <Link href="/" className="transition hover:text-flora-deep">
            {t("nav_home")}
          </Link>
          <span className="mx-3 text-flora-muted/40">/</span>
          <span className="text-flora-deep">{t("nav_custom")}</span>
        </nav>

        <div className="mt-12">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/60">
              {t("section_title")}
            </p>
            <h1 className="mt-5 font-display text-5xl font-semibold text-flora-deep md:text-6xl">
              {t("headline")}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-flora-muted/80">
              {t("description")}
            </p>
          </div>

          <div className="mx-auto mt-12 max-w-3xl">
            <CustomRequestForm />
          </div>
        </div>
      </section>
    </main>
  );
}
