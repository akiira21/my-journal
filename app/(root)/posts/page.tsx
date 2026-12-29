import PostListPage from "@/components/posts/post-list-page";
import { getAllPosts } from "@/lib/posts";

export const metadata = { title: "All Posts" };

export default function AllPostsPage() {
  return <PostListPage title="All Posts" posts={getAllPosts()} />;
}
