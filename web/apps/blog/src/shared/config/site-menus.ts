import type { SystemIconName } from "@goraebap/ui-react/icons";

export interface SiteMenu {
  id: "blog" | "marketplace";
  label: string;
  icon: SystemIconName;
  description: string;
  to: string;
  match: string[];
}

export const SITE_MENUS: SiteMenu[] = [
  {
    id: "blog",
    label: "블로그",
    icon: "stars2",
    description: "설계 생각과 프론트·백엔드 아티클 모음",
    to: "/blog",
    match: ["/blog"],
  },
  {
    id: "marketplace",
    label: "마켓플레이스",
    icon: "components",
    description: "Claude·Codex·Antigravity용 스킬 플러그인과 스킬북",
    to: "/marketplace",
    match: ["/marketplace", "/glossary"],
  },
];

export const FOOTER_MENUS: { label: string; to: string }[] = [
  { label: "블로그", to: "/blog" },
  { label: "마켓플레이스", to: "/marketplace" },
  { label: "용어집", to: "/glossary" },
];

const isUnder = (pathname: string, prefixes: string[]) =>
  prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

export const activeMenu = (pathname: string) =>
  SITE_MENUS.find((menu) => isUnder(pathname, menu.match));
