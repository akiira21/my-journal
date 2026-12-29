import Link from "next/link";
import CoverGrid from "@/components/interests/cover-grid";
import { siteConfig } from "@/config/site";
import { getItems, KINDS, topItems } from "@/lib/interests";

// Pages are prebuilt and refreshed from the database at most every 5 minutes.
export const revalidate = 300;

export const metadata = { title: siteConfig.interests.title };

export default async function InterestsPage() {
  const { title, intro } = siteConfig.interests;
  const all = await getItems();

  return (
    <>
      <h1 className="title-lg italic">{title}</h1>
      <p className="prose-text">{intro}</p>
      {!all && <p className="prose-text mt-8">The collection is not available right now.</p>}

      {all &&
        Object.entries(KINDS).map(([slug, { kind, title: heading }]) => {
          const items = all.filter((item) => item.kind === kind);
          return (
            <section key={slug} className="my-10">
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <h2 className="title-sm">{heading}</h2>
                <Link href={`/interests/${slug}`} className="link-muted">
                  View all {items.length}
                </Link>
              </div>
              {items.length ? <CoverGrid items={topItems(items, 4)} /> : <p className="prose-text">Nothing here yet.</p>}
            </section>
          );
        })}
    </>
  );
}
