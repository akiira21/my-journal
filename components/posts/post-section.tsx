import Link from "next/link";
import type { Post } from "@/lib/posts";
import PostList from "./post-list";

interface Props {
  title: string;
  href: string;
  posts: Post[];
}

/** Home page block: heading, "View all" link and a few posts. */
export default function PostSection({ title, href, posts }: Props) {
  if (posts.length === 0) return null;

  return (
    <section className="my-12">
      <div className="flex items-center justify-between pe-6">
        <h2 className="title-sm font-medium">{title}</h2>
        <Link href={href} className="link-muted">
          View all
        </Link>
      </div>
      <div className="my-4">
        <PostList posts={posts} />
      </div>
    </section>
  );
}
