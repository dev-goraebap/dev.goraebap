import { Link, createFileRoute } from "@tanstack/react-router";
import { buttonVariants } from "@goraebap/ui-react/components/button";
import { SkillArticle, findSkillDoc } from "@/entities/plugin-catalog";
import { PageState } from "@/shared/ui";

export const Route = createFileRoute("/marketplace/$skill/$")({
  validateSearch: (search: Record<string, unknown>): { stack?: string } => ({
    stack: typeof search.stack === "string" && search.stack ? search.stack : undefined,
  }),
  component: SkillDocPage,
});

function SkillDocPage() {
  const { skill: skillName, _splat } = Route.useParams();
  const { stack } = Route.useSearch();
  const found = findSkillDoc(skillName, _splat ?? "");

  if (!found) {
    return (
      <PageState
        kind="not-found"
        title="스킬 문서를 찾을 수 없습니다"
        action={
          <Link
            to="/marketplace/$skill"
            params={{ skill: skillName }}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            스킬 진입 문서로 돌아가기
          </Link>
        }
      />
    );
  }

  return (
    <SkillArticle
      key={`${found.doc.href}:${stack ?? "common"}`}
      skill={found.skill}
      doc={found.doc}
      initialStack={stack}
    />
  );
}
