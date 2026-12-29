import { notFound } from "next/navigation";
import CategorySection from "@/components/posts/category-section";
import BackLink from "@/components/ui/back-link";
import { getCategories, getPostsByCategory } from "@/lib/posts";

interface Props {
  params: { category: string };
}

export const generateStaticParams = () => getCategories().map((category) => ({ category }));

export function generateMetadata({ params }: Props) {
  const category = decodeURIComponent(params.category);
  return { title: category, description: `All posts related to ${category}` };
}

export default function CategoryPage({ params }: Props) {
  const category = decodeURIComponent(params.category);
  if (getPostsByCategory(category).length === 0) notFound();

  return (
    <div className="page-article">
      <BackLink />
      <div className="my-4">
        <CategorySection category={category} />
      </div>
    </div>
  );
}
