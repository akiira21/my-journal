import CoverGridSkeleton from "@/components/interests/cover-grid-skeleton";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading">
      <div className="skeleton mb-2 h-9 w-32" />
      <div className="my-10">
        <div className="skeleton mb-4 h-7 w-28" />
        <CoverGridSkeleton count={8} />
      </div>
    </div>
  );
}
