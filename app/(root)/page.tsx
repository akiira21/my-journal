import Logo from "@/components/layout/logo";
import Banner from "@/components/banner/banner";
import PostSection from "@/components/posts/post-section";
import { siteConfig } from "@/config/site";
import { getAllPosts, getFeaturedPosts, getPostsByTag } from "@/lib/posts";

export default function HomePage() {
  const { name, banner, home, collections } = siteConfig;

  return (
    <>
      {banner.enabled && (
        <div className="relative left-1/2 -mt-8 w-screen -translate-x-1/2">
          <Banner />
        </div>
      )}
      <div className="page-article">
        <header>
          {/* Page icon overlapping the banner */}
          <div
            className={`relative mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border bg-background shadow-sm ${banner.enabled ? "-mt-[4.5rem]" : ""}`}
          >
            <Logo width={44} height={44} />
          </div>
          <h1 className="title-lg italic">{name}</h1>
          <p className="mt-1 italic text-muted-foreground mb-4 text-sm">- {home.tagline}</p>
          {home.intro.map((line) => (
            <p key={line} className="mt-1 text-muted-foreground">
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
    </>
  );
}
