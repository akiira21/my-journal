import Logo from "@/components/layout/logo";
import PostSection from "@/components/posts/post-section";
import { siteConfig } from "@/config/site";
import { getAllPosts, getFeaturedPosts, getPostsByTag } from "@/lib/posts";

export default function HomePage() {
  const { name, banner, home, collections } = siteConfig;

  return (
    <div className="page-article">
      <header>
        {/* Page icon overlapping the banner */}
        <div
          className={`relative mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border bg-background shadow-sm ${banner.enabled ? "-mt-[4.5rem]" : ""}`}
        >
          <Logo width={44} height={44} />
        </div>
        <h1 className="title-lg italic">{name}</h1>
        {home.intro.map((line) => (
          <p key={line} className="mt-1 italic text-muted-foreground">
            {line}
          </p>
        ))}
      </header>

      <PostSection title="Featured Posts" href="/posts/featured" posts={getFeaturedPosts()} />
      <PostSection title="Recent" href="/posts" posts={getAllPosts().slice(0, home.recentCount)} />
      {collections.map(({ slug, title, tag }) => (
        <PostSection key={slug} title={title} href={`/posts/${slug}`} posts={getPostsByTag(tag).slice(0, home.recentCount)} />
      ))}
    </div>
  );
}
