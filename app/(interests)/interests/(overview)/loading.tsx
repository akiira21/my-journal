import CoverGridSkeleton from "@/components/interests/cover-grid-skeleton";
import { siteConfig } from "@/config/site";
import { KINDS } from "@/lib/interests";

export default function Loading() {
  const { title, intro } = siteConfig.interests;

  return (
    <div role="status" aria-label="Loading">
      <h1 className="title-lg italic">{title}</h1>
      <p className="prose-text">{intro}</p>
      {Object.entries(KINDS).map(([slug, { title: heading }]) => (
        <section key={slug} className="my-10">
          <h2 className="title-sm mb-4">{heading}</h2>
          <CoverGridSkeleton />
        </section>
      ))}
    </div>
  );
}
