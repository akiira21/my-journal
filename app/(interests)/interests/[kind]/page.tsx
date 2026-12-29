import CoverGrid from "@/components/interests/cover-grid";
import { getItems, KINDS, type KindSlug } from "@/lib/interests";

export const revalidate = 300;
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(KINDS).map((kind) => ({ kind }));

interface Props {
  params: Promise<{ kind: KindSlug }>;
}

export const generateMetadata = async ({ params }: Props) => {
  const { kind } = await params;
  return { title: KINDS[kind]?.title };
};

export default async function CollectionPage({ params }: Props) {
  const { kind: kindSlug } = await params;
  const { kind, title, statuses } = KINDS[kindSlug];
  const all = await getItems();
  const items = all?.filter((item) => item.kind === kind) ?? [];

  return (
    <>
      <h1 className="title-lg italic">{title}</h1>
      {items.length === 0 && (
        <p className="prose-text">{all ? "Nothing here yet." : "The collection is not available right now."}</p>
      )}
      {Object.entries(statuses).map(([status, label]) => {
        const group = items.filter((item) => item.status === status);
        if (group.length === 0) return null;
        return (
          <section key={status} className="my-10">
            <h2 className="title-sm mb-4">
              {label} <span className="meta-text">({group.length})</span>
            </h2>
            <CoverGrid items={group} />
          </section>
        );
      })}
    </>
  );
}
