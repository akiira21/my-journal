import PostListPage from "@/components/posts/post-list-page";
import { getPostsByTag } from "@/lib/posts";

export const metadata = { title: "Euler Problems" };

export default function EulerPostsPage() {
  return <PostListPage title="Euler Problems" posts={getPostsByTag("Euler")} />;
}
