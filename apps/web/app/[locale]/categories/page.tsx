import { locales } from "../../../i18n";
import { Suspense } from "react";

export function generateStaticParams() {
  return locales.map((locale: string) => ({ locale }));
}
import { Link } from "../../../lib/navigation";
import { getCategories } from "../../../lib/api";
import type { Category } from "../../../lib/types";

const categoryGradients = [
  "linear-gradient(140deg, #ede2f4 0%, #d8c6e6 100%)",
  "linear-gradient(140deg, #f1e6f6 0%, #e2d0f0 100%)",
  "linear-gradient(140deg, #f7effc 0%, #e7d6f5 100%)",
  "linear-gradient(140deg, #efe7f7 0%, #dac8ee 100%)",
  "linear-gradient(140deg, #f4ecfb 0%, #ddc8ef 100%)",
  "linear-gradient(140deg, #f7effc 0%, #e4d3f4 100%)"
];

const fallbackCategories = Array.from({ length: 6 }, (_, index) => ({
  id: `fallback-${index}`,
  title: `Item ${index + 1}`,
  description: `Description ${index + 1}`,
  gradient: categoryGradients[index % categoryGradients.length]
}));

function CategorySkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-3 animate-pulse">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="card">
          <div className="h-32 rounded-2xl bg-rose-ivory/50" />
          <div className="mt-5 h-8 w-1/2 rounded bg-rose-ivory/50" />
          <div className="mt-2 h-4 w-3/4 rounded bg-rose-ivory/50" />
        </div>
      ))}
    </div>
  );
}

async function CategoryList() {
  let categories: Category[] = [];
  try {
    categories = await getCategories({ next: { revalidate: 60 } });
  } catch {
    categories = [];
  }

  const items =
    categories.length > 0
      ? categories.map((category, index) => ({
        id: category.id,
        title: `Item ${index + 1}`,
        description: `Description ${index + 1}`,
        gradient: categoryGradients[index % categoryGradients.length]
      }))
      : fallbackCategories;

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {items.map((category) => (
        <div key={category.id} className="card">
          <div
            className="h-32 rounded-2xl"
            style={{ backgroundImage: category.gradient }}
          />
          <h3 className="mt-5 font-display text-2xl font-semibold text-flora-deep">
            {category.title}
          </h3>
          <p className="mt-2 text-sm text-flora-muted/70">
            {category.description}
          </p>
        </div>
      ))}
    </div>
  );
}

export default async function CategoriesPage() {
  return (
    <main className="relative overflow-hidden text-flora-muted">
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-10">
        <nav className="text-xs font-semibold uppercase tracking-[0.35em] text-flora-muted/70">
          <Link href="/" className="transition hover:text-flora-deep">
            Home
          </Link>
          <span className="mx-2 text-flora-muted/40">/</span>
          <span className="text-flora-deep">Categories</span>
        </nav>

        <div className="mt-10 space-y-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/70">
              Collections
            </p>
            <h1 className="mt-4 font-display text-4xl font-semibold text-flora-deep">
              Explore every collection.
            </h1>
            <p className="mt-3 text-sm text-flora-muted/80">
              Crafted to match weddings, engagements, and signature celebrations.
            </p>
          </div>

          <Suspense fallback={<CategorySkeleton />}>
            <CategoryList />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
