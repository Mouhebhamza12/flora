export function ProductSkeleton() {
  return (
    <div className="flex flex-col items-center text-center animate-pulse">
      <div className="relative mb-6 aspect-[3/4] w-full overflow-hidden rounded-sm bg-rose-ivory/50" />
      <div className="mb-2 h-8 w-3/4 rounded bg-rose-ivory/50" />
      <div className="mb-6 h-4 w-1/4 rounded bg-rose-ivory/50" />
      <div className="flex w-full flex-col gap-3 px-4">
        <div className="h-10 w-full rounded bg-rose-ivory/50" />
        <div className="h-10 w-full rounded bg-rose-ivory/50" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton() {
  return (
    <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <ProductSkeleton key={i} />
      ))}
    </div>
  );
}

