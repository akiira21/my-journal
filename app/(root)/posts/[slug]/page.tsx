import { notFound } from "next/navigation";
import "katex/dist/katex.min.css";
import { compileMDX } from "next-mdx-remote/rsc";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import Diary from "@/components/diary/diary";
import { mdxComponents } from "@/components/mdx";
import PostListPage from "@/components/posts/post-list-page";
import PostNav from "@/components/posts/post-nav";
import TableOfContents from "@/components/posts/table-of-contents";
import BackLink from "@/components/ui/back-link";
import { siteConfig } from "@/config/site";
import { getAllPosts, getPost, getPostsByTag, getReadingTime, getSections } from "@/lib/posts";
import { remarkMeta } from "@/lib/remark-meta";
import { formatDate } from "@/lib/utils";

interface Props {
  params: Promise<{ slug: string }>;
}

const getCollection = (slug: string) => siteConfig.collections.find((item) => item.slug === slug);

export const generateStaticParams = () =>
  [...getAllPosts(), ...siteConfig.collections].map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const collection = getCollection(slug);
  if (collection) return { title: collection.title };

  const post = getPost(slug);
  if (!post) return { title: "No post found" };

  const { title, description, createdAt } = post.metadata;
  return {
    title,
    description,
    openGraph: { title, description, type: "article", publishedTime: createdAt, url: `/posts/${post.slug}` },
    twitter: { card: "summary", title, description },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const collection = getCollection(slug);
  if (collection) {
    return <PostListPage title={collection.title} posts={getPostsByTag(collection.tag)} />;
  }

  const post = getPost(slug);
  if (!post) notFound();

  const { title, createdAt, updatedAt } = post.metadata;
  const { content } = await compileMDX({
    source: post.content,
    components: mdxComponents,
    options: {
      // Local MDX authors use JSX expressions; dangerous-expression filtering remains enabled by default.
      blockJS: false,
      mdxOptions: { remarkPlugins: [remarkMath], rehypePlugins: [remarkMeta, rehypeKatex] },
    },
  });

  return (
    <>
      {/* The diary replaces the floating table of contents, which sits in the same spot. */}
      {post.content.includes("<DiaryPage") ? <Diary /> : <TableOfContents sections={getSections(post.content)} />}
      <div className="page-article">
        <BackLink />
        <header className="my-4">
          <h1 className="title-lg italic">{title}</h1>
          <div className="meta-text my-2 flex items-center gap-x-2">
            <time>{formatDate(createdAt, true)}</time>
            <span>/</span>
            <span>{getReadingTime(post.content)} min read</span>
            {updatedAt && (
              <span className="border-l-2 pl-2 italic text-brand">
                Last Updated: {formatDate(updatedAt, true)}
              </span>
            )}
          </div>
        </header>
        <article className={post.content.includes("<DiaryPage") ? "diary-article" : undefined}>{content}</article>
        <PostNav slug={post.slug} />
      </div>
    </>
  );
}
