import { notFound } from "next/navigation";
import CategorySection from "@/components/posts/category-section";
import BackLink from "@/components/ui/back-link";
import { getCategories, getPostsByCategory } from "@/lib/posts";

interface Props {
  params: Promise<{ category: string }>;
}

export const generateStaticParams = () => getCategories().map((category) => ({ category }));

export async function generateMetadata({ params }: Props) {
  const { category: rawCategory } = await params;
  const category = decodeURIComponent(rawCategory);
  return { title: category, description: `All posts related to ${category}` };
}

export default async function CategoryPage({ params }: Props) {
  const { category: rawCategory } = await params;
  const category = decodeURIComponent(rawCategory);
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
