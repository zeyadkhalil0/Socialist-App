export function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-black/10 dark:border-white/10 p-5 flex items-center gap-4">
      <div className="skeleton w-12 h-12 rounded-xl flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-4 w-32 rounded-lg" />
        <div className="skeleton h-3 w-48 rounded-lg" />
      </div>
      <div className="skeleton w-20 h-8 rounded-xl" />
    </div>
  );
}

export function SkeletonHero() {
  return (
    <div className="flex flex-col items-center gap-4 py-12">
      <div className="skeleton w-24 h-24 rounded-full" />
      <div className="skeleton h-7 w-48 rounded-lg" />
      <div className="skeleton h-4 w-32 rounded-lg" />
      <div className="skeleton h-4 w-64 rounded-lg" />
      <div className="flex gap-4 mt-2">
        <div className="skeleton h-10 w-20 rounded-xl" />
        <div className="skeleton h-10 w-20 rounded-xl" />
        <div className="skeleton h-10 w-20 rounded-xl" />
      </div>
    </div>
  );
}
