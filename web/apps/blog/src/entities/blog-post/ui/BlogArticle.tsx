import {
  Children,
  isValidElement,
  useMemo,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";
import { Link } from "@tanstack/react-router";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@goraebap/ui-react/components/table";
import {
  CopyCodeBlock,
  FileTreeView,
  LayersDiagram,
  MermaidDiagram,
  headingToAnchor,
} from "@/shared/ui";
import type { BlogPost } from "../model/content";

function codeOf(node: ReactNode) {
  const code = Children.toArray(node).find(isValidElement) as
    ReactElement<{ className?: string; children?: ReactNode }> | undefined;
  const text = Children.toArray(code?.props.children ?? node).join("");
  const language = /language-(\S+)/.exec(code?.props.className ?? "")?.[1];
  return { code: text.replace(/\n$/, ""), language };
}

function Pre({ children }: { children?: ReactNode }) {
  const { code, language } = codeOf(children);
  if (language === "mermaid") return <MermaidDiagram code={code} />;
  if (language === "tree") return <FileTreeView code={code} />;
  if (language === "layers") return <LayersDiagram code={code} />;
  return <CopyCodeBlock code={code} language={language} />;
}

function Diagram({ caption, children }: { caption?: string; children?: ReactNode }) {
  const pre = Children.toArray(children).find(isValidElement) as
    ReactElement<{ children?: ReactNode }> | undefined;
  return <MermaidDiagram code={codeOf(pre?.props.children).code} caption={caption} />;
}

function Callout({ title, children }: { title?: string; children?: ReactNode }) {
  return (
    <aside className="border-foreground/25 bg-muted/40 [&_p]:text-muted-foreground space-y-1.5 rounded-r-xl border-l-2 px-4 py-3.5 [&_p]:text-sm [&_p]:leading-6">
      {title && <p className="!text-foreground text-sm font-semibold">{title}</p>}
      {children}
    </aside>
  );
}

const textOf = (node: ReactNode): string =>
  Children.toArray(node)
    .map((child) =>
      typeof child === "string" || typeof child === "number"
        ? String(child)
        : isValidElement<{ children?: ReactNode }>(child)
          ? textOf(child.props.children)
          : "",
    )
    .join("");

const COMPONENTS = {
  h2: ({ children }: ComponentProps<"h2">) => (
    <h2
      id={headingToAnchor(textOf(children))}
      className="scroll-mt-24 pt-3 text-xl font-semibold tracking-tight"
    >
      {children}
    </h2>
  ),
  h3: ({ children }: ComponentProps<"h3">) => (
    <h3
      id={headingToAnchor(textOf(children))}
      className="scroll-mt-24 pt-1 text-lg font-semibold tracking-tight"
    >
      {children}
    </h3>
  ),
  p: (props: ComponentProps<"p">) => (
    <p className="text-foreground/90 text-base leading-7" {...props} />
  ),
  ul: (props: ComponentProps<"ul">) => (
    <ul className="text-foreground/90 list-disc space-y-2 pl-5 text-base leading-7" {...props} />
  ),
  ol: (props: ComponentProps<"ol">) => (
    <ol className="text-foreground/90 list-decimal space-y-2 pl-5 text-base leading-7" {...props} />
  ),
  li: (props: ComponentProps<"li">) => <li {...props} />,
  blockquote: (props: ComponentProps<"blockquote">) => (
    <blockquote
      className="border-border text-muted-foreground border-l-2 pl-4 text-sm leading-6"
      {...props}
    />
  ),
  code: (props: ComponentProps<"code">) => (
    <code className="bg-muted rounded px-1 py-0.5 font-mono text-[0.85em]" {...props} />
  ),
  pre: Pre,
  table: ({ children }: ComponentProps<"table">) => (
    <div className="border-border overflow-x-auto rounded-lg border">
      <Table>{children}</Table>
    </div>
  ),
  thead: ({ children }: ComponentProps<"thead">) => <TableHeader>{children}</TableHeader>,
  tbody: ({ children }: ComponentProps<"tbody">) => <TableBody>{children}</TableBody>,
  tr: ({ children }: ComponentProps<"tr">) => <TableRow>{children}</TableRow>,
  th: ({ children }: ComponentProps<"th">) => <TableHead>{children}</TableHead>,
  td: ({ children }: ComponentProps<"td">) => (
    <TableCell className="text-sm whitespace-normal">{children}</TableCell>
  ),
  a: ({ href, children }: ComponentProps<"a">) =>
    href?.startsWith("/") ? (
      <Link to={href} className="font-medium underline underline-offset-4">
        {children}
      </Link>
    ) : (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="font-medium underline underline-offset-4"
      >
        {children}
      </a>
    ),
  Callout,
  Diagram,
};

export function BlogArticle({ post }: { post: BlogPost }) {
  const Body = post.module.default;
  const rendered = useMemo(() => <Body components={COMPONENTS} />, [Body]);

  return (
    <article className="space-y-6">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight break-keep sm:text-4xl">
          {post.meta.title ?? post.slug}
        </h1>
        {post.meta.summary && (
          <p className="text-muted-foreground text-base leading-7 break-keep">
            {post.meta.summary}
          </p>
        )}
      </header>
      <div className="space-y-5">{rendered}</div>
    </article>
  );
}
