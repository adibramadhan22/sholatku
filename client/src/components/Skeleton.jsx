export function SkeletonLine({ className = '' }) {
  return <div className={`skeleton h-4 ${className}`} />;
}

export function SkeletonCard() {
  return (
    <div className="card space-y-3">
      <SkeletonLine className="w-1/3" />
      <SkeletonLine className="w-2/3 h-8" />
      <SkeletonLine className="w-1/2" />
    </div>
  );
}

export function SkeletonPrayerGrid() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="card space-y-2">
          <SkeletonLine className="w-8 h-8 rounded-full" />
          <SkeletonLine className="w-1/2" />
          <SkeletonLine className="w-2/3 h-6" />
        </div>
      ))}
    </div>
  );
}
