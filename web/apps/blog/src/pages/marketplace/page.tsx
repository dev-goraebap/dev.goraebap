import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Badge } from "@goraebap/ui-react/components/badge";
import { Button, buttonVariants } from "@goraebap/ui-react/components/button";
import { SystemIcon } from "@goraebap/ui-react/icons";
import {
  InstallTabs,
  MARKET,
  PLUGIN,
  SKILLS,
  SKILL_CATEGORIES,
  type SkillEntry,
} from "@/entities/plugin-catalog";
import { SkillHierarchyMap } from "@/widgets/skill-map";

export const Route = createFileRoute("/marketplace/")({
  component: MarketplacePage,
});

function SkillCard({ skill }: { skill: SkillEntry }) {
  const [copied, setCopied] = useState(false);
  const repoSlug = MARKET.repository.replace(/^https:\/\/github\.com\//, "");
  const installCmd =
    skill.invocation === "explicit"
      ? `npx skills add ${repoSlug} --skill ${skill.name} -g`
      : `npx skills add ${repoSlug} --skill ${skill.name}`;

  const isExplicit = skill.invocation === "explicit";
  const isOrchestrator = skill.playbooks.length > 0;

  async function copyInstall() {
    try {
      await navigator.clipboard.writeText(installCmd);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // 클립보드 권한이 없으면 조용히 무시
    }
  }

  return (
    <section className="corner-squircle border-border bg-card hover:border-foreground/25 hover:bg-muted/30 flex flex-col justify-between gap-5 rounded-[24px] border p-5 shadow-xs transition-colors duration-200 sm:p-6">
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant={isOrchestrator ? "default" : "secondary"} className="text-[0.6875rem]">
              {skill.category}
            </Badge>
            <Badge variant="outline" className="text-[0.6875rem]">
              {isExplicit ? "명시 호출" : "AGENTS.md 조건부"}
            </Badge>
          </div>
          <span className="text-muted-foreground font-mono text-[0.6875rem] tabular-nums">
            ~{skill.tokenEstimate.toLocaleString()} 토큰
          </span>
        </div>

        <div className="space-y-1">
          <div className="flex items-baseline gap-2">
            <h2 className="text-foreground text-lg font-semibold tracking-tight">{skill.title}</h2>
          </div>
          <p className="text-muted-foreground font-mono text-xs">
            /{PLUGIN.name}:{skill.name}
          </p>
        </div>

        <p className="text-foreground/85 text-sm leading-relaxed break-keep">{skill.description}</p>

        <div className="text-muted-foreground flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
          {skill.playbooks.length > 0 && (
            <span className="bg-muted/70 rounded-full px-2.5 py-0.5">
              플레이북 {skill.playbooks.length}
            </span>
          )}
          {skill.references.length > 0 && (
            <span className="bg-muted/70 rounded-full px-2.5 py-0.5">
              레퍼런스 {skill.references.length}
            </span>
          )}
          {skill.glossaryDocs.length > 0 && (
            <span className="bg-muted/70 rounded-full px-2.5 py-0.5">용어집</span>
          )}
          {skill.playbooks.length === 0 && skill.references.length === 0 && (
            <span className="bg-muted/70 rounded-full px-2.5 py-0.5">단일 SKILL.md</span>
          )}
        </div>
      </div>

      <div className="border-border/70 flex flex-wrap items-center justify-between gap-2 border-t pt-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void copyInstall()}
          className="h-8 gap-1.5 font-mono text-xs"
        >
          <SystemIcon name={copied ? "check" : "copy"} className="size-3.5" />
          <span>{copied ? "명령 복사됨" : "npx skills 복사"}</span>
        </Button>

        <Link
          to={skill.href}
          className={buttonVariants({ variant: "default", size: "sm", className: "h-8 gap-1.5" })}
        >
          <span>스킬북 열기</span>
          <SystemIcon name="arrowRight" className="size-3.5" />
        </Link>
      </div>
    </section>
  );
}

function MarketplacePage() {
  const [category, setCategory] = useState<string>("전체");
  const visible = category === "전체" ? SKILLS : SKILLS.filter((s) => s.category === category);

  return (
    <article className="mx-auto max-w-6xl space-y-10 px-6 py-12">
      <header className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_31rem] lg:items-start">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src={PLUGIN.logoUrl}
              alt={`${PLUGIN.displayName} 로고`}
              width={44}
              height={44}
              className="corner-squircle ring-border/60 size-11 shrink-0 rounded-xl shadow-xs ring-1"
            />
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-3xl font-bold tracking-tight break-keep sm:text-4xl">
                  마켓플레이스
                </h1>
                <Badge variant="secondary" className="font-mono text-xs">
                  {PLUGIN.name}@{MARKET.name} v{PLUGIN.version}
                </Badge>
              </div>
              <p className="text-muted-foreground font-mono text-xs tabular-nums">
                공개 스킬 {SKILLS.length}개 · 문서 {PLUGIN.totalDocs}편 · 단일 플러그인 통합 배포
              </p>
            </div>
          </div>

          <p className="text-muted-foreground max-w-2xl text-base leading-7 break-keep">
            {MARKET.description}. 작업 절차(플레이북)는{" "}
            <code className="bg-muted rounded px-1 py-0.5 font-mono text-[0.85em]">
              goraebap-mode
            </code>
            에 모으고, 나머지 스킬은 기준(
            <code className="bg-muted rounded px-1 py-0.5 font-mono text-[0.85em]">references</code>
            )과 최하위 용어집(
            <code className="bg-muted rounded px-1 py-0.5 font-mono text-[0.85em]">glossary</code>
            )으로 단방향 계층을 유지합니다.
          </p>
        </div>

        <div className="corner-squircle border-border bg-card rounded-2xl border p-4 shadow-xs">
          <p className="text-foreground mb-2.5 text-xs font-semibold tracking-tight">
            전체 스킬 빠른 설치 · 업데이트
          </p>
          <InstallTabs />
        </div>
      </header>

      <SkillHierarchyMap />

      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-foreground text-lg font-semibold tracking-tight">개별 스킬 목록</h2>
            <div role="group" aria-label="스킬 카테고리 필터" className="flex flex-wrap gap-1.5">
              {["전체", ...SKILL_CATEGORIES].map((cat) => {
                const count =
                  cat === "전체" ? SKILLS.length : SKILLS.filter((s) => s.category === cat).length;
                return (
                  <Button
                    key={cat}
                    type="button"
                    size="sm"
                    shape="pill"
                    variant={category === cat ? "default" : "outline"}
                    aria-pressed={category === cat}
                    onClick={() => setCategory(cat)}
                    className="h-7 px-3 text-xs"
                  >
                    {cat}
                    <span className="ml-1 tabular-nums opacity-70">{count}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          <Link
            to="/glossary"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs font-medium transition-colors"
          >
            <SystemIcon name="book" className="size-3.5" />
            <span>통합 용어집 보기</span>
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {visible.map((skill) => (
            <SkillCard key={skill.name} skill={skill} />
          ))}
        </div>
      </section>
    </article>
  );
}
