import { useState } from "react";
import { Button } from "@goraebap/ui-react/components/button";
import { CopyCodeBlock } from "@/shared/ui";
import { MARKET } from "../model/catalog";

type AgentTab = "claude" | "codex" | "antigravity";

const TABS: { id: AgentTab; label: string }[] = [
  { id: "claude", label: "Claude Code" },
  { id: "codex", label: "Codex" },
  { id: "antigravity", label: "Antigravity" },
];

function snippetFor(tab: AgentTab, pluginId?: string): string {
  const repoSlug = MARKET.repository.replace(/^https:\/\/github\.com\//, "");
  if (tab === "claude") {
    return pluginId
      ? `/plugin marketplace add ${repoSlug}\n/plugin install ${pluginId}@${MARKET.name}`
      : `/plugin marketplace add ${repoSlug}\n/plugin install fullstack@${MARKET.name}`;
  }
  if (tab === "codex") {
    return pluginId
      ? `codex plugin marketplace add ${repoSlug} --ref main\ncodex plugin add ${pluginId}@${MARKET.name}`
      : `codex plugin marketplace add ${repoSlug} --ref main\ncodex plugin add fullstack@${MARKET.name}`;
  }
  const target = pluginId ?? "fullstack";
  return `# 저장소 클론 후 로컬 플러그인 동기화 (또는 plugins/${target} 폴더 복사)\nnode scripts/market/sync-local.mjs`;
}

export function InstallTabs({ pluginId }: { pluginId?: string }) {
  const [tab, setTab] = useState<AgentTab>("claude");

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
      <CopyCodeBlock code={snippetFor(tab, pluginId)} language="bash" />
    </div>
  );
}
