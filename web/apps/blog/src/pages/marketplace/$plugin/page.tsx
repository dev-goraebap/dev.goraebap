import { Link, createFileRoute } from "@tanstack/react-router";
import { Badge } from "@goraebap/ui-react/components/badge";
import { SystemIcon } from "@goraebap/ui-react/icons";
import { InstallTabs, findPlugin } from "@/entities/plugin-catalog";

export const Route = createFileRoute("/marketplace/$plugin/")({
  component: PluginOverviewPage,
});

function PluginOverviewPage() {
  const { plugin: pluginId } = Route.useParams();
  const plugin = findPlugin(pluginId);
  if (!plugin) return null;

  const isCore = plugin.marketMeta.tier === "core";
  const invocationLabel =
    plugin.marketMeta.invocation === "explicit"
      ? "명시 호출 전용"
      : plugin.marketMeta.invocation === "conditional"
        ? "AGENTS.md 조건부 자동"
        : "자동 호출 허용";

  return (
    <article className="mx-auto w-full max-w-4xl space-y-10 px-6 py-10 sm:px-8">
      <header className="border-border/80 flex flex-col gap-5 border-b pb-6 sm:flex-row sm:items-start">
        {plugin.logoUrl && (
          <img
            src={plugin.logoUrl}
            alt={`${plugin.manifest.displayName ?? plugin.id} 로고`}
            width={64}
            height={64}
            className="corner-squircle ring-border/60 size-16 shrink-0 rounded-2xl shadow-xs ring-1"
          />
        )}
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={isCore ? "secondary" : "outline"} className="text-xs">
              {isCore ? "Core" : "Experimental"}
            </Badge>
            <span className="text-muted-foreground font-mono text-xs">
              v{plugin.manifest.version}
            </span>
            <span className="text-muted-foreground font-mono text-xs">· {invocationLabel}</span>
            <span className="text-muted-foreground font-mono text-xs tabular-nums">
              · 문서 {plugin.docCount}편 · 진입 ~{plugin.totalSkillTokens.toLocaleString()} 토큰
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-3xl font-bold tracking-tight">
              {plugin.manifest.displayName ?? plugin.id}
            </h1>
            <p className="text-muted-foreground text-base leading-7 break-keep">
              {plugin.manifest.description}
            </p>
          </div>
        </div>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">설치 · 업데이트</h2>
        <InstallTabs plugin={plugin} />
      </section>

      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight">
            포함된 스킬 ({plugin.skills.length})
          </h2>
          <span className="text-muted-foreground text-xs">
            카드를 눌러 SKILL.md 라우터와 하위 문서를 읽을 수 있습니다.
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {plugin.skills.map((skill) => (
            <Link
              key={skill.name}
              to={skill.href}
              className="border-border bg-card hover:border-foreground/30 group flex flex-col justify-between gap-3 rounded-2xl border p-4 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-foreground font-mono text-sm font-semibold">
                    /{plugin.id}:{skill.name}
                  </span>
                  <SystemIcon
                    name="arrowRight"
                    className="text-muted-foreground size-3.5 transition-transform group-hover:translate-x-0.5"
                  />
                </div>
                <p className="text-muted-foreground line-clamp-3 text-xs leading-relaxed break-keep">
                  {skill.description}
                </p>
              </div>
              <div className="text-muted-foreground flex flex-wrap items-center gap-2 font-mono text-[0.6875rem] tabular-nums">
                <span>~{skill.tokenEstimate.toLocaleString()} 토큰</span>
                {skill.playbooks.length > 0 && <span>· 플레이북 {skill.playbooks.length}</span>}
                {skill.references.length > 0 && <span>· 레퍼런스 {skill.references.length}</span>}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {plugin.manifest.suggestedPrompts && plugin.manifest.suggestedPrompts.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight">추천 시작 프롬프트</h2>
          <ul className="space-y-2">
            {plugin.manifest.suggestedPrompts.map((prompt) => (
              <li
                key={prompt}
                className="border-border bg-muted/30 text-foreground/90 rounded-xl border px-4 py-2.5 text-sm"
              >
                “{prompt}”
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
