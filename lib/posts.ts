import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { cache } from "react";
import { slugify } from "./utils";

export interface Frontmatter {
  title: string;
  description?: string;
  categories: string[];
  tag?: string;
  featured?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Post {
  slug: string; // the file name; this is the URL
  metadata: Frontmatter;
  content: string;
}

export interface Section {
  id: string;
  title: string;
}

const CONTENT_DIR = path.join(process.cwd(), "content");

/** All posts, newest first. */
export const getAllPosts = cache((): Post[] =>
  fs
    .readdirSync(CONTENT_DIR)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(CONTENT_DIR, file), "utf-8"));
      return { slug: path.basename(file, ".mdx"), metadata: data as Frontmatter, content };
    })
    .sort((a, b) => Date.parse(b.metadata.createdAt) - Date.parse(a.metadata.createdAt))
);

export const getPost = (slug: string) => getAllPosts().find((post) => post.slug === slug);

export const getFeaturedPosts = () => getAllPosts().filter((post) => post.metadata.featured);

export const getPostsByTag = (tag: string) =>
  getAllPosts().filter((post) => post.metadata.tag === tag);

export const getPostsByCategory = (category: string) =>
  getAllPosts().filter((post) => post.metadata.categories.includes(category));

export const getCategories = () =>
  Array.from(new Set(getAllPosts().flatMap((post) => post.metadata.categories)));

export const getReadingTime = (content: string) => Math.ceil(content.split(" ").length / 100);

/** Top level ("# ") headings, skipping code blocks so code comments are not listed. */
export function getSections(content: string): Section[] {
  const withoutCode = content.replace(/```[\s\S]*?```/g, "");
  return Array.from(withoutCode.matchAll(/^# +(.+)$/gm), (match) => {
    const title = match[1].trim();
    return { id: slugify(title), title };
  });
}
