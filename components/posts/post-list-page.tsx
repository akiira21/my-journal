import BackLink from "@/components/ui/back-link";
import type { Post } from "@/lib/posts";
import PostList from "./post-list";

/** Shared layout for /posts, /posts/featured and /posts/euler-problems. */
export default function PostListPage({ title, posts }: { title: string; posts: Post[] }) {
  return (
    <div className="page-list">
      <BackLink />
      <h1 className="title-sm mt-6">{title}</h1>
      <div className="my-2">
        <PostList posts={posts} />
      </div>
    </div>
  );
}
