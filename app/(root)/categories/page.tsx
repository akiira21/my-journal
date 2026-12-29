import CategoriesBrowser from "@/components/posts/categories-browser";
import BackLink from "@/components/ui/back-link";
import { getCategories, getPostsByCategory } from "@/lib/posts";

export const metadata = { title: "Categories" };

export default function CategoriesPage() {
  const categories = getCategories().map((name) => ({
    name,
    posts: getPostsByCategory(name).map(({ slug, metadata: post }) => ({
      slug,
      title: post.title,
      description: post.description,
      createdAt: post.createdAt,
    })),
  }));

  return (
    <div className="page-article">
      <BackLink />
      <h1 className="title-md my-4">Categories</h1>
      <CategoriesBrowser categories={categories} />
    </div>
  );
}
