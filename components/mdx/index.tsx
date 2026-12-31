import type { ComponentProps, ReactElement, ReactNode } from "react";
import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { slugify } from "@/lib/utils";
import DiaryPage from "@/components/diary/diary-page";
import { Callout } from "./callout";
import CodeBlock from "./code-block";
import InlineCode from "./inline-code";
import LightboxImage from "./lightbox-image";
import { OrderedList, UnorderedList } from "./list";
import NumericalTable from "./numerical-table";
import VideoPlayer from "./video-player";

/** Reads title="..." and {1,3-5} from the text after the opening ``` fence. */
function parseMeta(meta = "") {
  const title = meta.match(/title=(?:"([^"]*)"|'([^']*)'|(\S+))/);
  const ranges = meta.match(/\{([\d,\s-]+)\}/)?.[1].split(",") ?? [];
  const highlightedLines = ranges.flatMap((range) => {
    const [start, end = start] = range.split("-").map(Number);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  });
  return { title: title?.[1] ?? title?.[2] ?? title?.[3], highlightedLines };
}

function Pre({ children }: { children?: ReactNode }) {
  const { className, metastring, children: code } = (
    children as ReactElement<{ className?: string; metastring?: string; children?: ReactNode }>
  ).props;
  return (
    <CodeBlock
      code={String(code ?? "").trim()}
      language={className?.replace("language-", "") ?? "text"}
      {...parseMeta(metastring)}
    />
  );
}

const Heading = ({ children }: { children?: ReactNode }) => (
  <h2 id={slugify(String(children))} className="title-sm my-4 text-lg">
    {children}
  </h2>
);

/** Everything that can be used inside a .mdx post. */
export const mdxComponents: MDXComponents = {
  h1: Heading,
  p: ({ children }) => <div className="prose-text">{children}</div>,
  blockquote: ({ children }) => (
    <blockquote className="my-2 border-l-2 pl-4 italic">{children}</blockquote>
  ),
  ul: ({ children }) => <ul className="prose-text my-3 list-disc space-y-1 pl-5">{children}</ul>,
  ol: ({ children }) => <ol className="prose-text my-3 list-decimal space-y-1 pl-5">{children}</ol>,
  a: ({ href = "", children }) => <Link href={href} className="link-brand">{children}</Link>,
  pre: Pre,
  img: (props) => (
    <div className="my-4">
      <LightboxImage {...(props as ComponentProps<typeof LightboxImage>)} />
    </div>
  ),
  Callout,
  DiaryPage,
  Link,
  NumericalTable,
  OrderedList,
  UnorderedList,
  TypographyInlineCode: InlineCode, // name used by existing posts
  VideoPlayer,
};
