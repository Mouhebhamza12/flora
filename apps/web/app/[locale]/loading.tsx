export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-rose-cream/30 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4">
        <div className="relative h-14 w-14">
          <div className="absolute inset-0 rounded-full border border-rose-deep/25" />
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-rose-deep/10 border-t-rose-deep" />
        </div>
        <span className="font-display text-sm font-semibold tracking-[0.35em] text-rose-deep/80">
          FLORA
        </span>
      </div>
    </div>
  );
}

