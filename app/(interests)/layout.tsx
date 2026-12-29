import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/layout/footer";
import Navbar from "@/components/layout/navbar";
import { siteConfig } from "@/config/site";
import { KINDS } from "@/lib/interests";

/** The personal area: same header and footer as the blog, but no blog content or banner. */
export default function InterestsLayout({ children }: { children: React.ReactNode }) {
  const { enabled, title } = siteConfig.interests;
  if (!enabled) notFound();

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[60vh] max-w-2xl px-4 pt-8">
        <nav aria-label={title} className="mb-8 flex flex-wrap gap-x-5 gap-y-2 border-b pb-3">
          <Link href="/interests" className="text-sm italic transition-colors hover:text-muted-foreground">
            Overview
          </Link>
          {Object.entries(KINDS).map(([slug, { title: label }]) => (
            <Link key={slug} href={`/interests/${slug}`} className="text-sm italic transition-colors hover:text-muted-foreground">
              {label}
            </Link>
          ))}
        </nav>
        {children}
      </main>
      <Footer />
    </>
  );
}
