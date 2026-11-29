import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { buttonVariants } from "@goraebap/ui-react/components/button";
import { SystemIcon } from "@goraebap/ui-react/icons";
import { findPlugin, pluginSidebarGroups } from "@/entities/plugin-catalog";
import { DocsShell, PageState } from "@/shared/ui";

export const Route = createFileRoute("/marketplace/$plugin")({
  component: PluginLayout,
});

function PluginLayout() {
  const { plugin: pluginId } = Route.useParams();
  const plugin = findPlugin(pluginId);

  if (!plugin) {
    return (
      <PageState
        kind="not-found"
        title="플러그인을 찾을 수 없습니다"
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
      label={`${plugin.manifest.displayName ?? plugin.id} 스킬북`}
      groups={pluginSidebarGroups(plugin)}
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
            <span className="text-foreground truncate text-sm font-semibold">
              {plugin.manifest.displayName ?? plugin.id}
            </span>
            <span className="text-muted-foreground font-mono text-[0.6875rem]">
              v{plugin.manifest.version}
            </span>
          </div>
        </div>
      }
    >
      <Outlet />
    </DocsShell>
  );
}
