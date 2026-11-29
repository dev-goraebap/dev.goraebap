import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Badge } from "@goraebap/ui-react/components/badge";
import { Button, buttonVariants } from "@goraebap/ui-react/components/button";
import { SystemIcon } from "@goraebap/ui-react/icons";
import { InstallTabs, MARKET, PLUGINS, type PluginEntry } from "@/entities/plugin-catalog";

export const Route = createFileRoute("/marketplace/")({
  component: MarketplacePage,
});

type TierFilter = "all" | "core" | "experimental";

function PluginCard({ plugin }: { plugin: PluginEntry }) {
  const isCore = plugin.marketMeta.tier === "core";
  return (
    <section className="border-border bg-card hover:border-foreground/25 flex flex-col justify-between gap-5 rounded-2xl border p-5 shadow-xs transition-colors">
      <div className="space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-foreground text-lg font-semibold tracking-tight">
                {plugin.manifest.displayName ?? plugin.id}
              </h2>
              <Badge variant={isCore ? "secondary" : "outline"} className="text-[0.6875rem]">
                {isCore ? "Core" : "Experimental"}
              </Badge>
              <span className="text-muted-foreground font-mono text-xs">
                v{plugin.manifest.version}
              </span>
            </div>
            <p className="text-muted-foreground font-mono text-xs">{plugin.id}</p>
          </div>
          <span className="text-muted-foreground shrink-0 font-mono text-xs tabular-nums">
            스킬 {plugin.skills.length} · 문서 {plugin.docCount}
          </span>
        </div>

        <p className="text-foreground/85 text-sm leading-relaxed break-keep">
          {plugin.manifest.description}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {plugin.skills.map((skill) => (
            <Link
              key={skill.name}
              to={skill.href}
              className="border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-xs transition-colors"
            >
              <span>
                /{plugin.id}:{skill.name}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <div className="border-border/70 flex items-center justify-between gap-3 border-t pt-4">
        <span className="text-muted-foreground font-mono text-xs tabular-nums">
          진입 컨텍스트 ~{plugin.totalSkillTokens.toLocaleString()} 토큰
        </span>
        <Link
          to={plugin.href}
          className={buttonVariants({ variant: "default", size: "sm", className: "gap-1.5" })}
        >
          <span>스킬북 열기</span>
          <SystemIcon name="arrowRight" className="size-3.5" />
        </Link>
      </div>
    </section>
  );
}

function MarketplacePage() {
  const [tier, setTier] = useState<TierFilter>("all");
  const hasExperimental = PLUGINS.some((p) => p.marketMeta.tier === "experimental");
  const visible =
    tier === "all" ? PLUGINS : PLUGINS.filter((plugin) => plugin.marketMeta.tier === tier);

  const totalSkills = PLUGINS.reduce((sum, p) => sum + p.skills.length, 0);
  const totalDocs = PLUGINS.reduce((sum, p) => sum + p.docCount, 0);

  return (
    <article className="mx-auto max-w-6xl space-y-10 px-6 py-12">
      <header className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_28rem] lg:items-end">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="font-mono text-xs">
              {MARKET.name}
            </Badge>
            <span className="text-muted-foreground font-mono text-xs tabular-nums">
              플러그인 {PLUGINS.length} · 스킬 {totalSkills} · 문서 {totalDocs}
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight break-keep sm:text-4xl">마켓플레이스</h1>
          <p className="text-muted-foreground max-w-2xl text-base leading-7 break-keep">
            {MARKET.description}. 별도 빌드 복제 없이 저장소의 순수 마크다운 스킬 원본을 Claude
            Code·Codex·Antigravity에서 그대로 설치하고, 이 화면에서 스킬북으로 읽을 수 있습니다.
          </p>
        </div>

        <div className="border-border bg-card rounded-2xl border p-4 shadow-xs">
          <p className="text-foreground mb-2.5 text-xs font-semibold tracking-tight">
            빠른 마켓 등록 · 설치
          </p>
          <InstallTabs />
        </div>
      </header>

      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {hasExperimental ? (
            <div role="group" aria-label="플러그인 티어 필터" className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: "전체", count: PLUGINS.length },
                  {
                    id: "core",
                    label: "Core",
                    count: PLUGINS.filter((p) => p.marketMeta.tier === "core").length,
                  },
                  {
                    id: "experimental",
                    label: "Experimental",
                    count: PLUGINS.filter((p) => p.marketMeta.tier === "experimental").length,
                  },
                ] as const
              ).map((item) => (
                <Button
                  key={item.id}
                  type="button"
                  size="sm"
                  shape="pill"
                  variant={tier === item.id ? "default" : "outline"}
                  aria-pressed={tier === item.id}
                  onClick={() => setTier(item.id)}
                  className="h-7 px-3 text-xs"
                >
                  {item.label}
                  <span className="ml-1 tabular-nums opacity-70">{item.count}</span>
                </Button>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-xs font-medium">
              공개 플러그인 {PLUGINS.length}종
            </p>
          )}

          <Link
            to="/glossary"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs font-medium transition-colors"
          >
            <SystemIcon name="book" className="size-3.5" />
            <span>통합 용어집 보기</span>
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {visible.map((plugin) => (
            <PluginCard key={plugin.id} plugin={plugin} />
          ))}
        </div>
      </section>
    </article>
  );
}
