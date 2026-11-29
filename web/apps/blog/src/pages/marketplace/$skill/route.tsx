import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { buttonVariants } from "@goraebap/ui-react/components/button";
import { SystemIcon } from "@goraebap/ui-react/icons";
import { PLUGIN, findSkill, skillSidebarGroups } from "@/entities/plugin-catalog";
import { DocsShell, PageState } from "@/shared/ui";

export const Route = createFileRoute("/marketplace/$skill")({
  component: SkillLayout,
});

function SkillLayout() {
  const { skill: skillName } = Route.useParams();
  const skill = findSkill(skillName);

  if (!skill) {
    return (
      <PageState
        kind="not-found"
        title="스킬을 찾을 수 없습니다"
        action={
          <Link to="/marketplace" className={buttonVariants({ variant: "outline", size: "sm" })}>
            마켓플레이스로 돌아가기
          </Link>
        }
      />
    );
  }

  return (
    <DocsShell
      label={`${skill.name} 스킬북`}
      groups={skillSidebarGroups(skill)}
      stickyHeader={
        <div className="space-y-2 pb-1">
          <Link
            to="/marketplace"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs font-medium transition-colors"
          >
            <SystemIcon name="chevronLeft" className="size-3.5" />
            <span>마켓플레이스</span>
          </Link>
          <div className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2">
              <img
                src={PLUGIN.logoUrl}
                alt=""
                width={22}
                height={22}
                className="size-5.5 shrink-0 rounded-md"
              />
              <span className="text-foreground truncate font-mono text-xs font-semibold">
                /{PLUGIN.name}:{skill.name}
              </span>
            </span>
            <span className="text-muted-foreground shrink-0 font-mono text-[0.6875rem]">
              v{PLUGIN.version}
            </span>
          </div>
        </div>
      }
    >
      <Outlet />
    </DocsShell>
  );
}
