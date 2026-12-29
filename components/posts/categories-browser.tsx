"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { formatDate } from "@/lib/utils";

interface CategoryPost {
  slug: string;
  title: string;
  description?: string;
  createdAt: string;
}

interface CategoryGroup {
  name: string;
  posts: CategoryPost[];
}

export default function CategoriesBrowser({ categories }: { categories: CategoryGroup[] }) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase();

  const filteredCategories = useMemo(
    () =>
      categories
        .map((category) => {
          const categoryMatches = category.name.toLocaleLowerCase().includes(normalizedQuery);
          const posts = !normalizedQuery || categoryMatches
            ? category.posts
            : category.posts.filter(({ title, description }) =>
                `${title} ${description ?? ""}`.toLocaleLowerCase().includes(normalizedQuery),
              );

          return { ...category, posts };
        })
        .filter(({ posts }) => posts.length > 0),
    [categories, normalizedQuery],
  );

  const postCount = new Set(categories.flatMap(({ posts }) => posts.map(({ slug }) => slug))).size;

  return (
    <div>
      <label className="relative mb-2 block">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search categories or posts..."
          aria-label="Search categories or posts"
          className="h-10 w-full rounded-lg border bg-background pl-10 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/20"
        />
      </label>
      <p className="meta-text mb-4">
        {categories.length} categories · {postCount} posts
      </p>

      {filteredCategories.length > 0 ? (
        <div className="space-y-4">
          {filteredCategories.map(({ name, posts }) => (
            <section key={name} className="py-2">
              <div className="flex items-center justify-between gap-3 py-2">
                <Link
                  href={`/categories/${encodeURIComponent(name)}`}
                  className="title-sm text-lg transition-colors hover:text-brand"
                >
                  {name}
                </Link>
                <span className="meta-text shrink-0">
                  {posts.length} {posts.length === 1 ? "post" : "posts"}
                </span>
              </div>
              <ul className="mt-1 space-y-1">
                {posts.map(({ slug, title, createdAt }) => (
                  <li key={slug}>
                    <Link
                      href={`/posts/${slug}`}
                      className="group flex flex-col gap-1 rounded-lg py-3 transition-colors hover:text-brand sm:flex-row sm:items-baseline sm:gap-4"
                    >
                      <span className="date-text shrink-0">{formatDate(createdAt)}</span>
                      <span className="text-sm group-hover:text-brand">{title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="py-6 text-center text-sm text-muted-foreground" role="status">
          No categories or posts match “{query}”.
        </p>
      )}
    </div>
  );
}
