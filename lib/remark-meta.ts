import { visit } from "unist-util-visit";

interface ElementNode {
  tagName: string;
  data?: { meta?: string };
  properties: Record<string, unknown>;
}

/** Passes the text after a ``` fence (title, highlighted lines) on to the code block. */
export const remarkMeta = () => (tree: Parameters<typeof visit>[0]) => {
  visit(tree, "element", (node) => {
    const element = node as unknown as ElementNode;
    if (element.tagName === "code" && element.data?.meta) {
      element.properties.metastring = element.data.meta;
    }
  });
};
