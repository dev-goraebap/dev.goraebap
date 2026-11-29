import { useEffect, useRef, useState } from "react";
import { Link, Outlet, createRootRoute, redirect, useRouterState } from "@tanstack/react-router";
import Lenis from "lenis";
import { SystemIcon } from "@goraebap/ui-react/icons";
import { SITE_MENUS, activeMenu } from "@/shared/config/site-menus";
import { DesignConfigProvider } from "@/shared/lib/design-config";
import { BrandMark, DesignSettings, MobileDocBar, SiteFooter, Wordmark } from "@/shared/ui";
import { DocSearch } from "@/widgets/doc-search";

// 이 시간 안에 끝나는 이동에는 진행 막대를 띄우지 않고, 한 번 띄운 막대는 최소 시간만큼 둔다.
const PENDING_BAR_DELAY_MS = 150;
const PENDING_BAR_MIN_MS = 300;

function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true });
    return () => lenis.destroy();
  }, [enabled]);
}

function RoutePendingBar() {
  const isLoading = useRouterState({ select: (state) => state.isLoading });
  const [visible, setVisible] = useState(false);
  const shownAt = useRef(0);

  useEffect(() => {
    if (isLoading) {
      const timer = window.setTimeout(() => {
        shownAt.current = Date.now();
        setVisible(true);
      }, PENDING_BAR_DELAY_MS);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(
      () => setVisible(false),
      Math.max(0, PENDING_BAR_MIN_MS - (Date.now() - shownAt.current)),
    );
    return () => window.clearTimeout(timer);
  }, [isLoading]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 top-0 z-50 h-3 overflow-hidden transition-opacity duration-200 ease-out ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className="absolute inset-x-0 top-0 h-[1.5px]"
        style={{
          clipPath: "ellipse(52% 100% at 50% 0%)",
          background:
            "linear-gradient(to right, transparent 0%, color-mix(in oklch, var(--primary) 26%, transparent) 18%, color-mix(in oklch, var(--primary) 68%, transparent) 50%, color-mix(in oklch, var(--primary) 26%, transparent) 82%, transparent 100%)",
        }}
      />
      <div
        className="absolute inset-x-0 top-0 h-2.5"
        style={{
          background:
            "radial-gradient(ellipse 46% 100% at 50% 0%, color-mix(in oklch, var(--primary) 22%, transparent) 0%, transparent 100%)",
        }}
      />
      {visible && (
        <div
          className="route-pending-shimmer absolute top-0 left-0 h-[1.5px] w-[42%]"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, color-mix(in oklch, var(--primary) 45%, transparent) 28%, var(--primary) 50%, color-mix(in oklch, var(--primary) 45%, transparent) 72%, transparent 100%)",
            boxShadow:
              "0 0 8px color-mix(in oklch, var(--primary) 55%, transparent), 0 1px 14px color-mix(in oklch, var(--primary) 28%, transparent)",
          }}
        />
      )}
    </div>
  );
}

const LEGACY_GLOSSARY_PATHS = /^\/(?:webapp\/)?(frontend|backend|design-system)\/glossary\/?$/;

export const Route = createRootRoute({
  // 예전 주소(/plugins/*, /webapp/*, /frontend/*, /backend/*, /design-system/*)를 /marketplace/*로 보낸다.
  beforeLoad: ({ location }) => {
    const legacyGlossary = location.pathname.match(LEGACY_GLOSSARY_PATHS);
    if (legacyGlossary) {
      const domain = legacyGlossary[1];
      const hash = location.hash ? `#${location.hash}` : "";
      throw redirect({
        href: hash ? `/glossary${hash}` : `/glossary?domain=${domain}`,
        replace: true,
      });
    }
    if (/^\/plugins(\/|$)/.test(location.pathname)) {
      throw redirect({
        href: location.href.replace(/^\/plugins/, "/marketplace"),
        replace: true,
      });
    }
    const oldArticle = location.pathname.match(
      /^\/(?:webapp\/)?(?:frontend|backend)\/articles\/([^/]+)\/?$/,
    );
    if (oldArticle) {
      throw redirect({ href: `/blog/${oldArticle[1]}`, replace: true });
    }
    if (/^\/(?:webapp\/)?frontend(\/|$)/.test(location.pathname)) {
      const rest = location.pathname.replace(/^\/(?:webapp\/)?frontend\/?/, "");
      throw redirect({
        href: rest
          ? `/marketplace/fullstack/frontend-engineering/${rest}`
          : "/marketplace/fullstack/frontend-engineering",
        replace: true,
      });
    }
    if (/^\/(?:webapp\/)?backend(\/|$)/.test(location.pathname)) {
      const rest = location.pathname.replace(/^\/(?:webapp\/)?backend\/?/, "");
      throw redirect({
        href: rest
          ? `/marketplace/fullstack/backend-engineering/${rest}`
          : "/marketplace/fullstack/backend-engineering",
        replace: true,
      });
    }
    if (/^\/(?:webapp\/)?design-system(\/|$)/.test(location.pathname)) {
      throw redirect({ href: "/marketplace/fullstack/frontend-uiux", replace: true });
    }
    if (/^\/(?:webapp|agents|playbook|sdlc)(\/|$)/.test(location.pathname)) {
      throw redirect({ href: "/marketplace/fullstack", replace: true });
    }
    if (/^\/blog\/project-structure\/?$/.test(location.pathname)) {
      throw redirect({ href: "/blog", replace: true });
    }
    const oldGoraebapMode = location.pathname.match(
      /^\/marketplace\/fullstack\/goraebap-mode(?:\/(.*))?$/,
    );
    if (oldGoraebapMode) {
      const sub = (oldGoraebapMode[1] ?? "").replace(/\/$/, "");
      if (sub === "playbooks/project-agent-docs" || sub === "reference/project-agent-docs") {
        throw redirect({ href: `/marketplace/workflow/lean-sdlc/${sub}`, replace: true });
      }
      if (
        sub === "playbooks/monorepo-setup" ||
        sub === "playbooks/fullstack-feature" ||
        sub === "reference/monorepo-structure"
      ) {
        throw redirect({ href: `/marketplace/fullstack/fullstack/${sub}`, replace: true });
      }
      throw redirect({ href: "/marketplace/workflow/goraebap-mode", replace: true });
    }
  },
  component: RootLayout,
});

function RootLayout() {
  const pathname = useRouterState({
    select: (state) => state.resolvedLocation?.pathname ?? state.location.pathname,
  });
  const isStatusScreen = useRouterState({
    select: (state) =>
      (state.status !== "pending" &&
        state.matches.length === 1 &&
        state.matches[0]?.routeId === "__root__") ||
      state.matches.some(
        (match) =>
          ("globalNotFound" in match && Boolean(match.globalNotFound)) ||
          match.status === "notFound" ||
          match.status === "error",
      ),
  });
  const isLanding = pathname === "/";
  const isSearchPage = pathname.replace(/\/$/, "") === "/search";
  useSmoothScroll(!isLanding);

  if (isLanding) {
    return (
      <DesignConfigProvider>
        <Outlet />
      </DesignConfigProvider>
    );
  }

  if (isSearchPage || isStatusScreen) {
    return (
      <DesignConfigProvider>
        <RoutePendingBar />
        <div className="bg-background text-foreground min-h-dvh">
          <Outlet />
        </div>
      </DesignConfigProvider>
    );
  }

  const current = activeMenu(pathname);
  const hasDocsShell = /^\/marketplace\/[^/]+/.test(pathname);

  return (
    <DesignConfigProvider>
      <RoutePendingBar />
      <div className="bg-background text-foreground flex min-h-screen flex-col">
        <header className="border-border/80 bg-background/85 sticky top-0 z-30 border-b backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-5 sm:px-6">
            {/* Left Brand */}
            <Link
              to="/"
              aria-label="dev.goraebap 처음으로"
              className="flex shrink-0 items-center gap-2.5 transition-opacity hover:opacity-85"
            >
              <span className="bg-primary text-primary-foreground inline-flex size-9 shrink-0 items-center justify-center rounded-md">
                <BrandMark className="size-7" />
              </span>
              <Wordmark className="hidden h-5 w-auto sm:block" />
            </Link>

            {/* Center Fixed Primary Nav: 블로그 · 마켓플레이스 */}
            <nav aria-label="주요 메뉴" className="flex items-center gap-1">
              {SITE_MENUS.map((menu) => (
                <Link
                  key={menu.id}
                  to={menu.to}
                  aria-current={menu === current ? "page" : undefined}
                  className={
                    menu === current
                      ? "bg-secondary text-foreground inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors"
                      : "text-muted-foreground hover:bg-accent/70 hover:text-foreground inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition-colors"
                  }
                >
                  <SystemIcon name={menu.icon} className="size-4" />
                  <span>{menu.label}</span>
                </Link>
              ))}
            </nav>

            {/* Right Utilities */}
            <div className="flex items-center gap-2.5">
              <DesignSettings />
              <DocSearch />
            </div>
          </div>
        </header>

        <div className="flex-1">
          <Outlet />
        </div>

        {!hasDocsShell && <SiteFooter />}
        <MobileDocBar />
      </div>
    </DesignConfigProvider>
  );
}
