import PostListPage from "@/components/posts/post-list-page";
import { getFeaturedPosts } from "@/lib/posts";

export const metadata = { title: "Featured Posts" };

export default function FeaturedPostsPage() {
  return <PostListPage title="Featured Posts" posts={getFeaturedPosts()} />;
}
