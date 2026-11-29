import { useState } from "react";
import { Button } from "@goraebap/ui-react/components/button";
import { CopyCodeBlock } from "@/shared/ui";
import { MARKET, PLUGINS, type PluginEntry } from "../model/catalog";

type InstallTab = "skills-cli" | "claude" | "codex" | "antigravity";

const TABS: { id: InstallTab; label: string }[] = [
  { id: "skills-cli", label: "프로젝트 스킬 (npx skills)" },
  { id: "claude", label: "Claude Code" },
  { id: "codex", label: "Codex" },
  { id: "antigravity", label: "Antigravity" },
];

function snippetFor(tab: InstallTab, plugin?: PluginEntry): string {
  const repoSlug = MARKET.repository.replace(/^https:\/\/github\.com\//, "");
  const target = plugin ?? PLUGINS.find((p) => p.id === "fullstack") ?? PLUGINS[0];
  const pluginId = target?.id ?? "fullstack";
  const skillNames = target?.skills.map((s) => s.name) ?? [];
  const isGlobalUtility = target?.marketMeta.invocation === "explicit";

  if (tab === "skills-cli") {
    const skillFlags = skillNames.length > 0 ? ` --skill ${skillNames.join(" ")}` : "";
    if (isGlobalUtility) {
      return `# 전역 유틸리티 설치 (Claude·Codex·Antigravity·Cursor 공통)\nnpx skills add ${repoSlug}${skillFlags} -g\n\n# 최신 버전 업데이트\nnpx skills update`;
    }
    return `# 팀·프로젝트 .agents/skills/에 설치 (모든 에이전트 공통)\nnpx skills add ${repoSlug}${skillFlags}\n\n# 최신 기준 업데이트\nnpx skills update`;
  }
  if (tab === "claude") {
    return `/plugin marketplace add ${repoSlug}\n/plugin install ${pluginId}@${MARKET.name}`;
  }
  if (tab === "codex") {
    return `codex plugin marketplace add ${repoSlug} --ref main\ncodex plugin add ${pluginId}@${MARKET.name}`;
  }
  return `# 저장소 클론 후 로컬 플러그인 동기화 (또는 plugins/${pluginId} 폴더 복사)\nnode scripts/market/sync-local.mjs`;
}

export function InstallTabs({ plugin }: { plugin?: PluginEntry }) {
  const defaultTab: InstallTab =
    plugin?.marketMeta.invocation === "explicit" ? "claude" : "skills-cli";
  const [tab, setTab] = useState<InstallTab>(defaultTab);

  return (
    <div className="space-y-2.5">
      <div role="tablist" aria-label="에이전트별 설치 방법" className="flex flex-wrap gap-1.5">
        {TABS.map((item) => (
          <Button
            key={item.id}
            type="button"
            role="tab"
            size="sm"
            shape="pill"
            variant={tab === item.id ? "default" : "outline"}
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className="h-7 px-3 text-xs"
          >
            {item.label}
          </Button>
        ))}
      </div>
      <CopyCodeBlock code={snippetFor(tab, plugin)} language="bash" />
    </div>
  );
}
