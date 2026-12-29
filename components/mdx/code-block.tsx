"use client";

import { useState } from "react";
import { Highlight, type PrismTheme } from "prism-react-renderer";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

// Colours come from styles/tokens.css, so light and dark mode need no extra code.
const theme: PrismTheme = {
  plain: { color: "hsl(var(--foreground))" },
  styles: [
    { types: ["comment", "prolog", "doctype", "cdata"], style: { color: "hsl(var(--muted-foreground))", fontStyle: "italic" } },
    { types: ["string", "attr-value"], style: { color: "var(--code-string)" } },
    { types: ["number", "boolean", "constant", "variable", "property", "symbol", "regex"], style: { color: "var(--code-number)" } },
    { types: ["keyword", "atrule", "attr-name"], style: { color: "var(--code-keyword)" } },
    { types: ["function"], style: { color: "var(--code-function)" } },
    { types: ["tag", "selector"], style: { color: "var(--code-tag)" } },
  ],
};

interface Props {
  code: string;
  language: string;
  title?: string;
  highlightedLines?: number[];
}

export default function CodeBlock({ code, language, title, highlightedLines = [] }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy code:", error);
    }
  };

  return (
    <div className="my-4 w-full overflow-hidden rounded-lg border bg-card shadow-sm">
      {title && (
        <div className="flex items-center justify-between border-b bg-muted px-4 py-3">
          <span className="font-mono text-sm font-medium text-muted-foreground">{title}</span>
          <button onClick={copy} className="p-2 text-muted-foreground hover:text-foreground" aria-label="Copy code">
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>
      )}
      <Highlight theme={theme} code={code} language={language}>
        {({ tokens, getLineProps, getTokenProps }) => (
          <pre className="whitespace-pre-wrap break-words p-2 font-mono text-sm leading-relaxed">
            {tokens.map((line, index) => (
              <div
                key={index}
                {...getLineProps({ line })}
                className={cn(highlightedLines.includes(index + 1) && "-ml-2 border-l-2 border-brand bg-brand-soft pl-2")}
              >
                <span className="mr-4 inline-block w-8 select-none text-right text-xs text-muted-foreground">
                  {index + 1}
                </span>
                {line.map((token, key) => (
                  <span key={key} {...getTokenProps({ token })} className="text-xs" />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
}
