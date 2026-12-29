/**
 * Make this blog yours: edit this file.
 * About page text: content/pages/about.mdx. Posts: content/*.mdx. Colours: styles/tokens.css.
 */
export const siteConfig = {
  name: "Arun Kumar's Journal",
  url: "https://arunspace.xyz", // no trailing slash
  author: { name: "Arun Kumar", url: "https://x.com/arundotspace" },
  description:
    "Hi I'm Arun Kumar, and this is my blog. I'm passionate about sharing my knowledge and learning in Mathematics, Machine Learning, React, and sometimes other topics that inspire me",
  keywords: ["Arun Kumar", "Blog", "Machine Learning", "Mathematics", "React", "AI", "Python"],

  logo: "", // e.g. "/logo.png" (file in public/). Empty = built-in logo

  banner: {
    enabled: true,
    height: 320, // pixels, up to 360
    speed: 1,
    image: "", // e.g. "/cover.jpg" replaces the sakura animation
  },

  home: {
    intro: [
      "A journal of things I learn and build.",
      "It covers topics like math, computer science, and machine learning.",
    ],
    recentCount: 3,
  },

  /** A collection groups posts by their `tag` and gets its own page at /posts/<slug>. */
  collections: [{ slug: "euler-problems", title: "Euler Problems", tag: "Euler" }],

  about: { showSketch: true },

  /** Anime and games come from MongoDB (DATABASE_URL). Set enabled: false to remove the section. */
  interests: {
    enabled: true,
    title: "Interests",
    intro: "What I watch and play when I'm not writing or building.",
  },

  footer: {
    tagline: "Thoughts, stories, and reflections from a wandering mind",
    note: "All rights reserved. Made with care and curiosity.",
  },

  social: [
    { label: "Twitter", href: "https://x.com/arundotspace" },
    { label: "GitHub", href: "https://github.com/akiira21" },
    { label: "Instagram", href: "https://instagram.com/arundotspace" },
  ],
};

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Posts", href: "/posts" },
  { label: "Categories", href: "/categories" },
  ...siteConfig.collections.map(({ slug, title }) => ({ label: title, href: `/posts/${slug}` })),
  ...(siteConfig.interests.enabled ? [{ label: siteConfig.interests.title, href: "/interests" }] : []),
  { label: "About", href: "/about" },
];
