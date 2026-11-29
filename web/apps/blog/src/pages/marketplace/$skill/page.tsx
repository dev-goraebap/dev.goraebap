import { createFileRoute } from "@tanstack/react-router";
import { InstallTabs, SkillArticle, findSkill } from "@/entities/plugin-catalog";

export const Route = createFileRoute("/marketplace/$skill/")({
  component: SkillEntryPage,
});

function SkillEntryPage() {
  const { skill: skillName } = Route.useParams();
  const skill = findSkill(skillName);
  if (!skill) return null;

  return (
    <div className="space-y-2">
      <div className="mx-auto w-full max-w-5xl px-6 pt-8 sm:px-8">
        <div className="corner-squircle border-border bg-card rounded-2xl border p-4 shadow-xs">
          <p className="text-foreground mb-2.5 text-xs font-semibold tracking-tight">
            이 스킬 단독 설치 · 전체 키트 설치
          </p>
          <InstallTabs skill={skill} />
        </div>
      </div>
      <SkillArticle key={skill.entryDoc.href} skill={skill} doc={skill.entryDoc} />
    </div>
  );
}
