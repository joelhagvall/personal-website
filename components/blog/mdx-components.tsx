import type { MDXComponents } from "mdx/types";
import Link from "next/link";

function sanitizeHref(href: string | undefined): { safeHref: string; isExternal: boolean } {
  const trimmed = href?.trim() ?? "";
  if (!trimmed) return { safeHref: "#", isExternal: false };
  if ((trimmed.startsWith("/") && !trimmed.startsWith("//")) || trimmed.startsWith("#")) {
    return { safeHref: trimmed, isExternal: false };
  }
  const lower = trimmed.toLowerCase();
  if (lower.startsWith("https://") || lower.startsWith("http://")) {
    return { safeHref: trimmed, isExternal: true };
  }
  if (lower.startsWith("mailto:")) {
    return { safeHref: trimmed, isExternal: false };
  }
  return { safeHref: "#", isExternal: false };
}

export const mdxComponents: MDXComponents = {
  h1: ({ children }) => (
    <h1 className="text-3xl font-bold text-foreground mt-8 mb-4">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-2xl font-semibold text-foreground mt-8 mb-3">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-xl font-semibold text-foreground mt-6 mb-2">{children}</h3>
  ),
  p: ({ children }) => (
    <p className="text-foreground/80 text-lg leading-relaxed mb-4">{children}</p>
  ),
  a: ({ href, children }) => {
    const { safeHref, isExternal } = sanitizeHref(href);
    return (
      <Link
        href={safeHref}
        className="text-primary hover:text-primary/80 underline decoration-primary/50 hover:decoration-primary transition-colors"
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
      >
        {children}
      </Link>
    );
  },
  ul: ({ children }) => (
    <ul className="list-disc pl-6 text-foreground/80 mb-4 space-y-2">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-6 text-foreground/80 mb-4 space-y-2">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="text-lg pl-2">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="border-l-4 border-primary/50 pl-4 my-4 text-muted-foreground italic">
      {children}
    </blockquote>
  ),
  code: ({ children }) => (
    <code className="bg-white/10 px-1.5 py-0.5 rounded text-sm font-mono text-primary">
      {children}
    </code>
  ),
  pre: ({ children }) => (
    <pre className="bg-black/50 border border-primary/20 rounded-lg p-4 overflow-x-auto mb-4">
      {children}
    </pre>
  ),
  hr: () => <hr className="border-primary/20 my-8" />,
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  em: ({ children }) => <em className="italic text-foreground/90">{children}</em>,
};
