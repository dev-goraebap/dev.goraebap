import {
  Children,
  cloneElement,
  createElement,
  isValidElement,
  useMemo,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";
import { Link } from "@tanstack/react-router";
import { Badge } from "@goraebap/ui-react/components/badge";
import { Button } from "@goraebap/ui-react/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@goraebap/ui-react/components/table";
import { SystemIcon } from "@goraebap/ui-react/icons";
import { annotateDomainPlain, glossaryForDomain } from "@/shared/lib/glossary";
import { useRegisterMobileToc } from "@/shared/lib/mobile-doc-bar";
import {
  CopyCodeBlock,
  FileTreeView,
  GlossaryTerm,
  LayersDiagram,
  MermaidDiagram,
  TableOfContents,
  extractHeadingsFromMarkdown,
  headingToAnchor,
} from "@/shared/ui";
import {
  MARKET,
  resolveSkillHref,
  type SkillDoc,
  type SkillEntry,
  type SkillMarkdownModule,
} from "../model/catalog";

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

function createComponents(doc: SkillDoc) {
  return {
    h1: () => null,
    h2: ({ children }: ComponentProps<"h2">) => (
      <h2
        id={headingToAnchor(textOf(children))}
        className="scroll-mt-24 pt-2 text-xl font-semibold tracking-tight"
      >
        {children}
      </h2>
    ),
    h3: ({ children }: ComponentProps<"h3">) => (
      <h3
        id={headingToAnchor(textOf(children))}
        className="scroll-mt-24 text-lg font-semibold tracking-tight"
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
      <ol
        className="text-foreground/90 list-decimal space-y-2 pl-5 text-base leading-7"
        {...props}
      />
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
    a: ({ href, children }: ComponentProps<"a">) => {
      const resolved = href ? resolveSkillHref(doc, href) : undefined;
      if (resolved?.startsWith("/")) {
        return (
          <Link to={resolved} className="font-medium underline underline-offset-4">
            {children}
          </Link>
        );
      }
      return (
        <a
          href={resolved}
          target="_blank"
          rel="noreferrer"
          className="font-medium underline underline-offset-4"
        >
          {children}
        </a>
      );
    },
  };
}

function glossaryDomainFor(skillName: string): string | null {
  if (skillName === "frontend-engineering") return "frontend";
  if (skillName === "backend-engineering") return "backend";
  if (skillName === "frontend-uiux") return "design-system";
  return null;
}

type NodeProps = { children?: ReactNode };

function applyGlossary(
  node: ReactNode,
  domain: string,
  components: ReturnType<typeof createComponents>,
  seen: Set<string>,
  insideText = false,
): ReactNode {
  if (typeof node === "string") {
    if (!insideText) return node;
    const { byId } = glossaryForDomain(domain);
    return annotateDomainPlain(domain, node, seen).map((seg, i) => {
      if (typeof seg === "string") return seg;
      const entry = byId[seg.id];
      if (!entry) return seg.label;
      return (
        <GlossaryTerm
          key={`sg-${i}`}
          id={entry.id}
          term={entry.term}
          korean={entry.korean}
          domainLabel={entry.domainLabel}
          definition={entry.definition}
          distinction={entry.distinction}
          stacks={entry.stacks}
        >
          {seg.label}
        </GlossaryTerm>
      );
    });
  }
  if (Array.isArray(node)) {
    return node.map((child, idx) => (
      <span key={idx} className="contents">
        {applyGlossary(child, domain, components, seen, insideText)}
      </span>
    ));
  }
  if (!isValidElement<NodeProps>(node)) return node;
  if (node.type === components.code || node.type === components.pre || node.type === components.a) {
    return node;
  }
  const nextInside =
    insideText ||
    node.type === components.p ||
    node.type === components.li ||
    node.type === components.td ||
    node.type === components.th;
  if (node.props.children === undefined) return node;
  return cloneElement(node, {
    children: applyGlossary(node.props.children, domain, components, seen, nextInside),
  });
}

function renderMarkdownModule(
  mod: SkillMarkdownModule,
  doc: SkillDoc,
  components: ReturnType<typeof createComponents>,
) {
  const element = (
    mod.default as unknown as (props: { components: object }) => ReactElement<NodeProps>
  )({ components });
  const domain = doc.relPath.endsWith("glossary.md") ? null : glossaryDomainFor(doc.skillName);
  if (!domain) return element;
  return createElement(
    "div",
    { className: "space-y-5" },
    applyGlossary(element.props.children, domain, components, new Set<string>()),
  );
}

export function SkillArticle({
  skill,
  doc,
  initialStack,
}: {
  skill: SkillEntry;
  doc: SkillDoc;
  initialStack?: string;
}) {
  const [selectedStack, setSelectedStack] = useState<string>(() => {
    if (initialStack && doc.stacks.some((s) => s.id === initialStack)) return initialStack;
    return "common";
  });
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [copiedRaw, setCopiedRaw] = useState(false);

  const activeVariant =
    selectedStack === "common" ? null : (doc.stacks.find((s) => s.id === selectedStack) ?? null);
  const activeSource = activeVariant ? activeVariant.source : doc.source;
  const activeModule = activeVariant ? activeVariant.module : doc.module;

  const components = useMemo(() => createComponents(doc), [doc]);
  const rendered = useMemo(
    () => renderMarkdownModule(activeModule, doc, components),
    [activeModule, doc, components],
  );
  const headings = useMemo(() => extractHeadingsFromMarkdown(activeSource), [activeSource]);
  useRegisterMobileToc(headings);

  const invokeCommand = `/${doc.pluginId}:${doc.skillName}`;
  const githubFileUrl = `${MARKET.repository}/blob/main/${doc.repoPath}`;
  const issuePrefillUrl = `${MARKET.repository}/issues/new?title=${encodeURIComponent(
    `[inbox:gap][${doc.pluginId}/${doc.skillName}] `,
  )}&body=${encodeURIComponent(`## 대상 문서\n- 경로: \`${doc.repoPath}\`\n\n## 발견한 문제 / 제안\n`)}`;

  async function copyText(value: string, setter: (v: boolean) => void) {
    try {
      await navigator.clipboard.writeText(value);
      setter(true);
      window.setTimeout(() => setter(false), 1800);
    } catch {
      // 클립보드 권한이 없으면 조용히 무시
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl items-start gap-10 px-6 py-10 sm:px-8">
      <article className="min-w-0 flex-1 space-y-6">
        {/* 상단 스킬 메타 헤더 */}
        <header className="border-border/80 space-y-4 border-b pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void copyText(invokeCommand, setCopiedCmd)}
              className="border-border bg-secondary/70 hover:bg-secondary text-foreground inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-xs transition-colors"
              title="호출 명령 복사"
            >
              <span>{invokeCommand}</span>
              <SystemIcon name={copiedCmd ? "check" : "copy"} className="size-3 opacity-75" />
            </button>
            {skill.invocation === "explicit" ? (
              <Badge variant="outline" className="text-[0.6875rem]">
                명시 호출 전용
              </Badge>
            ) : (
              <Badge variant="outline" className="text-[0.6875rem]">
                AGENTS.md 조건부 자동
              </Badge>
            )}
            <span className="text-muted-foreground font-mono text-xs tabular-nums">
              ~{doc.tokenEstimate.toLocaleString()} 토큰 · {doc.lineCount}줄
            </span>
            {typeof doc.meta.myScore === "number" && (
              <Badge variant="secondary" className="font-mono text-[0.6875rem]">
                품질 {doc.meta.myScore}/5
              </Badge>
            )}
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight break-keep sm:text-3xl">
              {doc.title}
            </h1>
            {doc.summary && (
              <p className="text-muted-foreground text-sm leading-relaxed break-keep sm:text-base">
                {doc.summary}
              </p>
            )}
          </div>

          {/* 범용 스택 전환기 (스택 변형 파일이 있는 모든 문서에서 자동 활성화) */}
          {doc.stacks.length > 0 && (
            <div
              role="tablist"
              aria-label="스택 기준 선택"
              className="flex flex-wrap items-center gap-1.5 pt-1"
            >
              <Button
                type="button"
                role="tab"
                size="sm"
                shape="pill"
                variant={selectedStack === "common" ? "default" : "outline"}
                aria-selected={selectedStack === "common"}
                onClick={() => setSelectedStack("common")}
                className="h-7 px-3 text-xs"
              >
                공통 기준
              </Button>
              {doc.stacks.map((stack) => (
                <Button
                  key={stack.id}
                  type="button"
                  role="tab"
                  size="sm"
                  shape="pill"
                  variant={selectedStack === stack.id ? "default" : "outline"}
                  aria-selected={selectedStack === stack.id}
                  onClick={() => setSelectedStack(stack.id)}
                  className="h-7 px-3 text-xs"
                >
                  {stack.label}
                </Button>
              ))}
            </div>
          )}
        </header>

        {/* 마크다운 본문 */}
        <div className="space-y-5">{rendered}</div>
      </article>

      {/* 우측 레일: TOC + 원문 복사 / GitHub / 피드백 */}
      <aside
        aria-label="문서 목차 및 도구"
        className="hidden w-52 shrink-0 space-y-6 xl:sticky xl:top-[calc(3.5rem+2.5rem)] xl:block"
      >
        {headings.length > 0 && (
          <div className="max-h-[calc(100dvh-14rem)] [scrollbar-width:none] overflow-y-auto pr-1 [&::-webkit-scrollbar]:hidden">
            <TableOfContents items={headings} />
          </div>
        )}
        <div className="border-border/80 space-y-1.5 border-t pt-4 text-xs">
          <button
            type="button"
            onClick={() => void copyText(activeSource, setCopiedRaw)}
            className="text-muted-foreground hover:text-foreground flex w-full cursor-pointer items-center gap-2 py-1 transition-colors"
          >
            <SystemIcon name={copiedRaw ? "check" : "copy"} className="size-3.5" />
            <span>{copiedRaw ? "원문 복사됨" : "원문 마크다운 복사"}</span>
          </button>
          <a
            href={githubFileUrl}
            target="_blank"
            rel="noreferrer"
            className="text-muted-foreground hover:text-foreground flex items-center gap-2 py-1 transition-colors"
          >
            <SystemIcon name="code" className="size-3.5" />
            <span>GitHub 원본 보기</span>
          </a>
          <a
            href={issuePrefillUrl}
            target="_blank"
            rel="noreferrer"
            className="text-muted-foreground hover:text-foreground flex items-center gap-2 py-1 transition-colors"
          >
            <SystemIcon name="externalLink" className="size-3.5" />
            <span>이 문서 피드백 남기기</span>
          </a>
        </div>
      </aside>
    </div>
  );
}
