import Link from "next/link";
import { getAllPosts } from "@/lib/posts";

/** Links to the neighbouring posts, shown under an article. */
export default function PostNav({ slug }: { slug: string }) {
  const posts = getAllPosts(); // newest first
  const index = posts.findIndex((post) => post.slug === slug);
  const links = [
    { label: "Older post", post: posts[index + 1] },
    { label: "Newer post", post: posts[index - 1] },
  ];

  return (
    <nav aria-label="More posts" className="mt-12 grid gap-4 border-t pt-6 sm:grid-cols-2">
      {links.map(
        ({ label, post }) =>
          post && (
            <Link key={label} href={`/posts/${post.slug}`} className="rounded-lg border p-4 hover:border-brand">
              <span className="meta-text block">{label}</span>
              {post.metadata.title}
            </Link>
          )
      )}
    </nav>
  );
}
