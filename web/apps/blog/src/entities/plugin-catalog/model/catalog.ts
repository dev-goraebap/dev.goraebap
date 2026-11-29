import type { ComponentType } from "react";
import type { SystemIconName } from "@goraebap/ui-react/icons";
import marketJson from "@repo/market.json";
import type { DocsNavGroup } from "@/shared/ui";

interface PluginManifest {
  name: string;
  displayName?: string;
  version: string;
  logo?: string;
  description: string;
  author?: { name: string; url?: string } | string;
  homepage?: string;
  repository?: { type?: string; url: string } | string;
  suggestedPrompts?: string[];
}

export type InvocationMode = "explicit" | "conditional" | "auto";

interface PluginMarketMeta {
  tier: "core" | "experimental";
  channel: "stable" | "canary";
  category: string;
  invocation: InvocationMode;
  listed: boolean;
}

interface SkillDocMeta {
  title?: string;
  summary?: string;
  name?: string;
  description?: string;
  "disable-model-invocation"?: boolean;
  group?: string;
  order?: number;
  icon?: SystemIconName;
  myScore?: number;
  myNote?: string;
  myReviewedAt?: string | Date;
}

export interface SkillMarkdownModule {
  default: ComponentType<{ components?: Record<string, unknown> }>;
  frontmatter?: SkillDocMeta;
}

interface SkillStackVariant {
  id: string;
  label: string;
  relPath: string;
  meta: SkillDocMeta;
  module: SkillMarkdownModule;
  source: string;
}

export interface SkillDoc {
  pluginId: string;
  skillName: string;
  section: "entry" | "playbooks" | "reference";
  /** 스킬 폴더 기준 URL 경로 (entry면 "", 나머지는 "playbooks/project-setup" 등) */
  docSlug: string;
  /** 스킬 폴더 기준 파일 상대경로 (예: "SKILL.md", "reference/routing/index.md") */
  relPath: string;
  /** 저장소 루트 기준 파일 경로 */
  repoPath: string;
  href: string;
  title: string;
  summary: string;
  order: number;
  group?: string;
  icon?: SystemIconName;
  meta: SkillDocMeta;
  module: SkillMarkdownModule;
  source: string;
  lineCount: number;
  tokenEstimate: number;
  stacks: SkillStackVariant[];
}

export interface SkillEntry {
  pluginId: string;
  name: string;
  title: string;
  description: string;
  invocation: InvocationMode;
  href: string;
  entryDoc: SkillDoc;
  playbooks: SkillDoc[];
  references: SkillDoc[];
  allDocs: SkillDoc[];
  lineCount: number;
  tokenEstimate: number;
}

export interface PluginEntry {
  id: string;
  manifest: PluginManifest;
  marketMeta: PluginMarketMeta;
  logoUrl?: string;
  href: string;
  readmeModule?: SkillMarkdownModule;
  readmeSource: string;
  skills: SkillEntry[];
  docCount: number;
  totalSkillTokens: number;
}

const STACK_LABELS: Record<string, string> = {
  common: "공통",
  "react-tanstack": "React · TanStack",
  react: "React",
  angular: "Angular",
  springboot: "Spring Boot",
  nestjs: "NestJS",
};

const STACK_ORDER = ["react-tanstack", "react", "angular", "springboot", "nestjs"];
const STACK_SET = new Set(STACK_ORDER);

function stackSort(a: string, b: string) {
  const ia = STACK_ORDER.indexOf(a);
  const ib = STACK_ORDER.indexOf(b);
  if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  return a.localeCompare(b);
}

function estimateTokens(text: string): number {
  const korean = (text.match(/[가-힣]/g) ?? []).length;
  const other = text.length - korean;
  return Math.ceil(korean * 0.7 + other * 0.28);
}

function normalizePluginKey(rawKey: string): { pluginId: string; rest: string } | null {
  const match = /(?:^|\/)plugins\/([^/]+)\/(.+)$/.exec(rawKey.replace(/\\/g, "/"));
  if (!match) return null;
  return { pluginId: match[1], rest: match[2] };
}

const MANIFEST_FILES = import.meta.glob<PluginManifest>("@plugins/*/plugin.json", {
  eager: true,
  import: "default",
});
const LOGO_FILES = import.meta.glob<string>("@plugins/*/assets/logo.{svg,png,webp,jpg,jpeg}", {
  eager: true,
  import: "default",
});
const README_MODULES = import.meta.glob<SkillMarkdownModule>("@plugins/*/README.md", {
  eager: true,
});
const README_SOURCES = import.meta.glob<string>("@plugins/*/README.md", {
  query: "?raw",
  import: "default",
  eager: true,
});
const SKILL_MODULES = import.meta.glob<SkillMarkdownModule>("@plugins/*/skills/**/*.md", {
  eager: true,
});
const SKILL_SOURCES = import.meta.glob<string>("@plugins/*/skills/**/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

export const MARKET = {
  name: marketJson.name,
  displayName: marketJson.displayName,
  description: marketJson.description,
  repository: marketJson.repository,
  homepage: marketJson.homepage,
  feedbackRepo: marketJson.feedbackRepo,
};

function cleanDescription(desc: string): string {
  return desc
    .replace(/^사용자가 명시적으로 호출했을 때만 사용합니다\.\s*/, "")
    .replace(
      /^프로젝트 AGENTS\.md에 [^\s]+ 기준 사용이 명시되어 있거나 사용자가 명시적으로 호출했을 때 사용합니다\.\s*/,
      "",
    )
    .trim();
}

function extractHeadingTitle(raw: string, fallback: string): string {
  const withoutFm = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
  const h1 = /^#\s+(.+)$/m.exec(withoutFm);
  return h1 ? h1[1].trim() : fallback;
}

function buildPlugins(): PluginEntry[] {
  const manifests = new Map<string, PluginManifest>();
  for (const [key, value] of Object.entries(MANIFEST_FILES)) {
    const norm = normalizePluginKey(key);
    if (norm && norm.rest === "plugin.json") manifests.set(norm.pluginId, value);
  }

  const logos = new Map<string, string>();
  for (const [key, url] of Object.entries(LOGO_FILES)) {
    const norm = normalizePluginKey(key);
    if (norm) logos.set(norm.pluginId, url);
  }

  const readmes = new Map<string, { mod: SkillMarkdownModule; raw: string }>();
  for (const [key, mod] of Object.entries(README_MODULES)) {
    const norm = normalizePluginKey(key);
    if (norm && norm.rest === "README.md") {
      readmes.set(norm.pluginId, { mod, raw: README_SOURCES[key] ?? "" });
    }
  }

  // Group all skill markdown files by pluginId -> skillName
  const skillFileBuckets = new Map<
    string,
    Map<string, { relPath: string; mod: SkillMarkdownModule; raw: string }[]>
  >();

  for (const [key, mod] of Object.entries(SKILL_MODULES)) {
    const norm = normalizePluginKey(key);
    if (!norm || !norm.rest.startsWith("skills/")) continue;
    const afterSkills = norm.rest.slice("skills/".length);
    const slashIdx = afterSkills.indexOf("/");
    if (slashIdx === -1) continue;
    const skillName = afterSkills.slice(0, slashIdx);
    const relPath = afterSkills.slice(slashIdx + 1);
    const raw = SKILL_SOURCES[key] ?? "";

    let bySkill = skillFileBuckets.get(norm.pluginId);
    if (!bySkill) {
      bySkill = new Map();
      skillFileBuckets.set(norm.pluginId, bySkill);
    }
    let list = bySkill.get(skillName);
    if (!list) {
      list = [];
      bySkill.set(skillName, list);
    }
    list.push({ relPath, mod, raw });
  }

  const declaredMeta = marketJson.plugins as Record<string, Partial<PluginMarketMeta>>;
  const declaredOrder = Object.keys(declaredMeta);
  const plugins: PluginEntry[] = [];

  for (const [pluginId, manifest] of manifests) {
    const rawMeta = declaredMeta[pluginId] ?? {};
    const invocation: InvocationMode =
      rawMeta.invocation === "conditional" || rawMeta.invocation === "auto"
        ? rawMeta.invocation
        : "explicit";
    const marketMeta: PluginMarketMeta = {
      tier: rawMeta.tier === "core" ? "core" : "experimental",
      channel: rawMeta.channel === "stable" ? "stable" : "canary",
      category: rawMeta.category ?? "Productivity",
      invocation,
      listed: rawMeta.listed !== false,
    };
    if (!marketMeta.listed) continue;

    const bySkill = skillFileBuckets.get(pluginId) ?? new Map();
    const skills: SkillEntry[] = [];

    for (const [skillName, files] of bySkill) {
      const entryFile = files.find(
        (f: { relPath: string; mod: SkillMarkdownModule; raw: string }) => f.relPath === "SKILL.md",
      );
      if (!entryFile) continue;

      const entryMeta = entryFile.mod.frontmatter ?? {};
      const entryRaw = entryFile.raw;
      const entryTitle = entryMeta.title ?? extractHeadingTitle(entryRaw, skillName);
      const entryDesc = cleanDescription(entryMeta.description ?? entryMeta.summary ?? "");

      const entryDoc: SkillDoc = {
        pluginId,
        skillName,
        section: "entry",
        docSlug: "",
        relPath: "SKILL.md",
        repoPath: `plugins/${pluginId}/skills/${skillName}/SKILL.md`,
        href: `/marketplace/${pluginId}/${skillName}`,
        title: entryTitle,
        summary: entryDesc,
        order: 0,
        icon: "compass",
        meta: entryMeta,
        module: entryFile.mod,
        source: entryRaw,
        lineCount: entryRaw.replace(/\r\n/g, "\n").split("\n").length,
        tokenEstimate: estimateTokens(entryRaw),
        stacks: [],
      };

      // Group stack files by parent directory
      const stacksByDir = new Map<string, SkillStackVariant[]>();
      const primaryFiles: { relPath: string; mod: SkillMarkdownModule; raw: string }[] = [];

      for (const f of files) {
        if (f.relPath === "SKILL.md") continue;
        const baseName = f.relPath.split("/").pop()?.replace(/\.md$/, "") ?? "";
        const parentDir = f.relPath.includes("/")
          ? f.relPath.slice(0, f.relPath.lastIndexOf("/"))
          : "";
        if (parentDir && STACK_SET.has(baseName)) {
          const arr = stacksByDir.get(parentDir) ?? [];
          arr.push({
            id: baseName,
            label: STACK_LABELS[baseName] ?? baseName,
            relPath: f.relPath,
            meta: f.mod.frontmatter ?? {},
            module: f.mod,
            source: f.raw,
          });
          stacksByDir.set(parentDir, arr);
        } else {
          primaryFiles.push(f);
        }
      }

      const playbooks: SkillDoc[] = [];
      const references: SkillDoc[] = [];

      for (const f of primaryFiles) {
        const section: "playbooks" | "reference" = f.relPath.startsWith("playbooks/")
          ? "playbooks"
          : "reference";
        const isIndex = f.relPath.endsWith("/index.md");
        const docSlug = isIndex
          ? f.relPath.slice(0, -"/index.md".length)
          : f.relPath.replace(/\.md$/, "");
        const parentDir = isIndex ? docSlug : "";
        const stacks = (parentDir ? (stacksByDir.get(parentDir) ?? []) : []).sort((a, b) =>
          stackSort(a.id, b.id),
        );
        const meta = f.mod.frontmatter ?? {};
        const fallbackTitle = docSlug.split("/").pop() ?? docSlug;

        const doc: SkillDoc = {
          pluginId,
          skillName,
          section,
          docSlug,
          relPath: f.relPath,
          repoPath: `plugins/${pluginId}/skills/${skillName}/${f.relPath}`,
          href: `/marketplace/${pluginId}/${skillName}/${docSlug}`,
          title: meta.title ?? extractHeadingTitle(f.raw, fallbackTitle),
          summary: meta.summary ?? "",
          order: typeof meta.order === "number" ? meta.order : 99,
          group: meta.group,
          icon: meta.icon,
          meta,
          module: f.mod,
          source: f.raw,
          lineCount: f.raw.replace(/\r\n/g, "\n").split("\n").length,
          tokenEstimate: estimateTokens(f.raw),
          stacks,
        };

        if (section === "playbooks") playbooks.push(doc);
        else references.push(doc);
      }

      const sortDocs = (a: SkillDoc, b: SkillDoc) =>
        a.order - b.order || a.docSlug.localeCompare(b.docSlug);
      playbooks.sort(sortDocs);
      references.sort(sortDocs);

      skills.push({
        pluginId,
        name: skillName,
        title: entryTitle,
        description: entryDesc,
        invocation: entryMeta["disable-model-invocation"] ? "explicit" : marketMeta.invocation,
        href: entryDoc.href,
        entryDoc,
        playbooks,
        references,
        allDocs: [entryDoc, ...playbooks, ...references],
        lineCount: entryDoc.lineCount,
        tokenEstimate: entryDoc.tokenEstimate,
      });
    }

    // Put orchestrator (`goraebap-mode`) or plugin-entry skill (`pluginId`) first if present, then alphabetical
    skills.sort((a, b) => {
      const aPrimary = a.name === "goraebap-mode" || a.name === pluginId;
      const bPrimary = b.name === "goraebap-mode" || b.name === pluginId;
      if (aPrimary && !bPrimary) return -1;
      if (!aPrimary && bPrimary) return 1;
      return a.name.localeCompare(b.name);
    });

    const readme = readmes.get(pluginId);
    const docCount = skills.reduce((sum, s) => sum + s.allDocs.length, 0);
    const totalSkillTokens = skills.reduce((sum, s) => sum + s.tokenEstimate, 0);

    plugins.push({
      id: pluginId,
      manifest,
      marketMeta,
      logoUrl: logos.get(pluginId),
      href: `/marketplace/${pluginId}`,
      readmeModule: readme?.mod,
      readmeSource: readme?.raw ?? "",
      skills,
      docCount,
      totalSkillTokens,
    });
  }

  plugins.sort((a, b) => {
    const ia = declaredOrder.indexOf(a.id);
    const ib = declaredOrder.indexOf(b.id);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.id.localeCompare(b.id);
  });

  return plugins;
}

export const PLUGINS: PluginEntry[] = buildPlugins();

export function findPlugin(pluginId: string): PluginEntry | undefined {
  return PLUGINS.find((p) => p.id === pluginId);
}

export function findSkillDoc(
  pluginId: string,
  splat: string,
): { plugin: PluginEntry; skill: SkillEntry; doc: SkillDoc } | undefined {
  const plugin = findPlugin(pluginId);
  if (!plugin) return undefined;
  const clean = splat.replace(/^\/+|\/+$/g, "");
  if (!clean) return undefined;
  const parts = clean.split("/");
  const skillName = parts[0];
  const docSlug = parts.slice(1).join("/");
  const skill = plugin.skills.find((s) => s.name === skillName);
  if (!skill) return undefined;
  const doc = skill.allDocs.find((d) => d.docSlug === docSlug);
  if (!doc) return undefined;
  return { plugin, skill, doc };
}

export function pluginSidebarGroups(plugin: PluginEntry): DocsNavGroup[] {
  const groups: DocsNavGroup[] = [
    {
      items: [
        {
          label: "개요 · 설치",
          href: plugin.href,
          icon: "rocket",
        },
      ],
    },
  ];

  for (const skill of plugin.skills) {
    const items: DocsNavGroup["items"] = [
      {
        label: "SKILL.md",
        href: skill.href,
        icon: "compass",
        badge: "진입",
      },
    ];

    if (skill.playbooks.length > 0) {
      items.push({
        label: "플레이북",
        icon: "rocket",
        children: skill.playbooks.map((doc) => ({
          label: doc.title,
          href: doc.href,
          icon: doc.icon,
        })),
      });
    }

    if (skill.references.length > 0) {
      // Group nested reference folders (e.g. reference/components/*) cleanly
      const topRefs: SkillDoc[] = [];
      const componentRefs: SkillDoc[] = [];
      for (const doc of skill.references) {
        if (doc.docSlug.startsWith("reference/components/")) componentRefs.push(doc);
        else topRefs.push(doc);
      }
      if (topRefs.length > 0) {
        items.push({
          label: "레퍼런스",
          icon: "book",
          children: topRefs.map((doc) => ({
            label: doc.title,
            href: doc.href,
            icon: doc.icon,
          })),
        });
      }
      if (componentRefs.length > 0) {
        items.push({
          label: "컴포넌트 기준",
          icon: "components",
          children: componentRefs.map((doc) => ({
            label: doc.title,
            href: doc.href,
            icon: doc.icon,
          })),
        });
      }
    }

    groups.push({
      title: skill.name,
      items,
    });
  }

  return groups;
}

/**
 * 스킬 마크다운 내부의 상대 경로 링크(예: `../routing/index.md`, `react.md#구조`, `../frontend-uiux/SKILL.md`)를
 * 블로그 SPA 경로(`/marketplace/<plugin>/<skill>/...`)로 변환한다.
 */
export function resolveSkillHref(doc: SkillDoc, rawHref: string): string {
  if (!rawHref || /^(https?:|mailto:|#)/.test(rawHref)) return rawHref;
  if (rawHref.startsWith("/")) return rawHref;

  const [filePart, hash] = rawHref.split("#");
  const suffix = hash ? `#${hash}` : "";

  // Resolve relative to `skills/<skillName>/<relPath>`
  const baseSegments = [doc.skillName, ...doc.relPath.split("/").slice(0, -1)];
  for (const seg of decodeURI(filePart).split("/")) {
    if (!seg || seg === ".") continue;
    if (seg === "..") baseSegments.pop();
    else baseSegments.push(seg);
  }
  if (baseSegments.length === 0) return rawHref;

  const targetSkill = baseSegments[0];
  const rest = baseSegments.slice(1).join("/");
  if (!rest || rest === "SKILL.md") {
    return `/marketplace/${doc.pluginId}/${targetSkill}${suffix}`;
  }

  // Stack file sibling (e.g. `react.md` inside a folder -> same page with ?stack=react)
  const fileName = baseSegments[baseSegments.length - 1];
  const stem = fileName.replace(/\.md$/, "");
  if (STACK_SET.has(stem) && baseSegments.length >= 3) {
    const parentSlug = baseSegments.slice(1, -1).join("/");
    return `/marketplace/${doc.pluginId}/${targetSkill}/${parentSlug}?stack=${stem}${suffix}`;
  }

  const cleanSlug = rest.replace(/\/index\.md$/, "").replace(/\.md$/, "");
  return `/marketplace/${doc.pluginId}/${targetSkill}/${cleanSlug}${suffix}`;
}

export function allSkillPrerenderRoutes(): string[] {
  const routes: string[] = ["/marketplace"];
  for (const plugin of PLUGINS) {
    routes.push(plugin.href);
    for (const skill of plugin.skills) {
      for (const doc of skill.allDocs) {
        routes.push(doc.href);
      }
    }
  }
  return routes;
}
