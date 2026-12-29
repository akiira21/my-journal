/** Placeholder with the same layout as <CoverGrid />. */
export default function CoverGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <ul aria-hidden className="grid grid-cols-2 gap-x-4 gap-y-6 min-[420px]:grid-cols-3 sm:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <div className="skeleton aspect-[2/3] rounded-lg" />
          <div className="skeleton mt-2 h-4 w-4/5" />
          <div className="skeleton mt-2 h-3 w-1/3" />
        </li>
      ))}
    </ul>
  );
}
