export default function InlineCode({ children }: { children: React.ReactNode }) {
  return (
    <code className="relative mx-1 inline-block rounded-md border bg-muted p-1 font-mono text-xs text-brand">
      {children}
    </code>
  );
}
