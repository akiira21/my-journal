import Link from "next/link";
import { getPostsByCategory } from "@/lib/posts";
import { formatDate } from "@/lib/utils";

export default function CategorySection({ category }: { category: string }) {
  return (
    <section>
      <h2 className="title-sm my-4 text-lg">{category}</h2>
      <ul className="my-2">
        {getPostsByCategory(category).map(({ slug, metadata }) => (
          <li key={slug}>
            <Link href={`/posts/${slug}`} className="link-row">
              <span className="date-text">{formatDate(metadata.createdAt)}</span>
              <span>{metadata.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
