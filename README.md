# Personal blog (Next.js + MDX)

    npm install
    cp .env.example .env    # add your MongoDB URL
    npm run dev

## Make it yours

| To change | Edit |
| --- | --- |
| Name, intro, links, footer, banner, collections | `config/site.ts` |
| About page | `content/pages/about.mdx` |
| Interests page text | `interests` in `config/site.ts` |
| Posts | `content/*.mdx` (delete the examples; also `archive/`) |
| Colours | `styles/tokens.css` |
| Headings, links, text styles | `styles/components.css` |
| Logo and favicon | `logo` in the config, `app/favicon.ico` |
| Analytics (optional) | `NEXT_PUBLIC_GOOGLE_ANALYTICS` env variable |

## New post

Create `content/my-post.mdx`. The file name becomes the URL.

    ---
    title: "My post"
    description: "One line shown in the post list."
    categories: ["Notes"]
    createdAt: "2026-12-29T09:00:00Z"
    tag: ""          # matches a collection's tag
    featured: false  # true = shown under Featured Posts
    ---

    # First heading

## Interests data

Anime and games are read from MongoDB through Prisma. Add and edit them
in the diary app's Studio (same `DATABASE_URL`), or with `npx prisma studio`.
Changes appear within about 5 minutes. For a brand new database run `npx prisma db push` once.
On Vercel, add `DATABASE_URL` to the environment variables and allow access in Atlas.

## Blog and interests are separate

- Blog: `content/*.mdx` in this repo, pages in `app/(root)/`. No database needed.
- Interests: MongoDB, pages in `app/(interests)/`, code in `components/interests/` and `lib/interests.ts`.

## Your own components in MDX

1. Create the component, for example `components/mdx/my-chart.tsx` (add `"use client"` if it uses state or events).
2. In `components/mdx/index.tsx`, import it and add it to `mdxComponents`.
3. Use it in any post: `<MyChart />`.
