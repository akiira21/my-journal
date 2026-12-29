# Personal blog (Next.js + MDX)

    npm install
    npm run dev

## Make it yours

| To change | Edit |
| --- | --- |
| Name, intro, links, footer, banner, collections | `config/site.ts` |
| About page | `content/pages/about.mdx` |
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
