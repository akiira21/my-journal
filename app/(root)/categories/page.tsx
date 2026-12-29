import CategorySection from "@/components/posts/category-section";
import BackLink from "@/components/ui/back-link";
import { getCategories } from "@/lib/posts";

export const metadata = { title: "Categories" };

export default function CategoriesPage() {
  return (
    <div className="page-article">
      <BackLink />
      <h1 className="title-md my-4">Categories</h1>
      {getCategories().map((category) => (
        <div key={category} className="my-6 max-w-xl">
          <CategorySection category={category} />
        </div>
      ))}
    </div>
  );
}
