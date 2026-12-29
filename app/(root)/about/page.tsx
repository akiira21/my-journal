import fs from "fs";
import path from "path";
import { compileMDX } from "next-mdx-remote/rsc";
import { mdxComponents } from "@/components/mdx";
import FibonacciSketch from "@/components/sketches/fibonacci-sketch";
import BackLink from "@/components/ui/back-link";
import { siteConfig } from "@/config/site";

export const metadata = { title: "About" };

export default async function AboutPage() {
  const source = fs.readFileSync(path.join(process.cwd(), "content/pages/about.mdx"), "utf-8");
  const { content } = await compileMDX({ source, components: mdxComponents });

  return (
    <div className="page-article">
      <BackLink />
      <h1 className="title-lg my-4 italic">About Me</h1>
      {content}
      {siteConfig.about.showSketch && <FibonacciSketch />}
    </div>
  );
}
