import { siteConfig } from "@/config/site";
import { getAllPosts } from "@/lib/posts";

const pages = ["", "/about", "/posts", "/posts/featured", "/categories"];
if (siteConfig.interests.enabled) pages.push("/interests", "/interests/anime", "/interests/games");

export default function sitemap() {
  return [
    ...[...pages, ...siteConfig.collections.map((c) => `/posts/${c.slug}`)].map((page) => ({ url: `${siteConfig.url}${page}` })),
    ...getAllPosts().map(({ slug, metadata }) => ({
      url: `${siteConfig.url}/posts/${slug}`,
      lastModified: metadata.updatedAt ?? metadata.createdAt,
    })),
  ];
}
