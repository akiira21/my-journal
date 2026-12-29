import { siteConfig } from "@/config/site";
import { getAllPosts } from "@/lib/posts";

export const dynamic = "force-static";

const escapeXml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function GET() {
  const items = getAllPosts()
    .map(({ slug, metadata }) => {
      const link = `${siteConfig.url}/posts/${slug}`;
      return `<item>
  <title>${escapeXml(metadata.title)}</title>
  <link>${link}</link>
  <guid>${link}</guid>
  <description>${escapeXml(metadata.description ?? "")}</description>
  <pubDate>${new Date(metadata.createdAt).toUTCString()}</pubDate>
</item>`;
    })
    .join("\n");

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>${escapeXml(siteConfig.name)}</title>
  <link>${siteConfig.url}</link>
  <description>${escapeXml(siteConfig.description)}</description>
${items}
</channel>
</rss>`;

  return new Response(feed, { headers: { "Content-Type": "application/xml" } });
}
