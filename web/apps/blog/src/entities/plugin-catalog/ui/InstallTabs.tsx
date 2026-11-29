import { useState } from "react";
import { Button } from "@goraebap/ui-react/components/button";
import { CopyCodeBlock } from "@/shared/ui";
import { MARKET, PLUGIN, type SkillEntry } from "../model/catalog";

type InstallTab = "skills-cli" | "claude" | "codex" | "antigravity";

const TABS: { id: InstallTab; label: string }[] = [
  { id: "skills-cli", label: "npx skills (권장)" },
  { id: "claude", label: "Claude Code" },
  { id: "codex", label: "Codex" },
  { id: "antigravity", label: "Antigravity" },
];

function snippetFor(tab: InstallTab, skill?: SkillEntry): string {
  const repoSlug = MARKET.repository.replace(/^https:\/\/github\.com\//, "");

  if (tab === "skills-cli") {
    if (skill) {
      const globalFlag = skill.invocation === "explicit" ? " -g" : "";
      return `# ${skill.name} 스킬 설치 (Claude·Codex·Antigravity·Cursor 공통)\nnpx skills add ${repoSlug} --skill ${skill.name}${globalFlag}\n\n# 최신 버전 업데이트\nnpx skills update`;
    }
    return `# 전체 공개 스킬을 프로젝트 .agents/skills/에 설치 (모든 에이전트 공통)\nnpx skills add ${repoSlug}\n\n# 최신 기준 업데이트\nnpx skills update`;
  }
  if (tab === "claude") {
    return `/plugin marketplace add ${repoSlug}\n/plugin install ${PLUGIN.name}@${MARKET.name}`;
  }
  if (tab === "codex") {
    return `codex plugin marketplace add ${repoSlug} --ref main\ncodex plugin add ${PLUGIN.name}@${MARKET.name}`;
  }
  return `# 저장소 클론 후 로컬 플러그인 일괄 동기화 (~/.gemini/config/plugins/${PLUGIN.name})\nnode scripts/market/sync-local.mjs`;
}

export function InstallTabs({ skill }: { skill?: SkillEntry }) {
  const [tab, setTab] = useState<InstallTab>("skills-cli");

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
      <CopyCodeBlock code={snippetFor(tab, skill)} language="bash" />
    </div>
  );
}
