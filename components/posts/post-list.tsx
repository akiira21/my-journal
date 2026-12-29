import Link from "next/link";
import { getReadingTime, type Post } from "@/lib/posts";
import { formatDate } from "@/lib/utils";

/** Blog entries: date and reading time, title, summary and categories. */
export default function PostList({ posts }: { posts: Post[] }) {
  return (
    <ul className="divide-y">
      {posts.map(({ slug, metadata, content }) => (
        <li key={slug} className="py-5">
          <p className="meta-text">
            {formatDate(metadata.createdAt, true)} / {getReadingTime(content)} min read
          </p>
          <Link href={`/posts/${slug}`} className="title-sm mt-1 block hover:text-brand">
            {metadata.title}
          </Link>
          {metadata.description && <p className="prose-text mt-1 line-clamp-2">{metadata.description}</p>}
          <div className="mt-2 flex flex-wrap gap-2">
            {metadata.categories.map((category) => (
              <Link key={category} href={`/categories/${encodeURIComponent(category)}`} className="chip">
                {category}
              </Link>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
