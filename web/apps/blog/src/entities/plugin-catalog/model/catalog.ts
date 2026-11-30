import type { ComponentType } from "react";
import type { SystemIconName } from "@goraebap/ui-react/icons";
import marketJson from "@repo/market.json";
import logoUrl from "@repo/assets/logo.svg";
import type { DocsNavGroup } from "@/shared/ui";

export type InvocationMode = "explicit" | "conditional" | "auto";

interface SkillMarketMeta {
  category?: string;
  role?: string;
  invocation?: InvocationMode;
  internal?: boolean;
  enforcePurity?: boolean;
}

interface SkillDocMeta {
  title?: string;
  summary?: string;
  name?: string;
  description?: string;
  "disable-model-invocation"?: boolean;
  metadata?: { internal?: boolean };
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
  pluginName: string;
  skillName: string;
  section: "entry" | "playbooks" | "references" | "glossary";
  /** 스킬 폴더 기준 URL 경로 (entry면 "", 나머지는 "playbooks/onboarding", "references/routing", "glossary" 등) */
  docSlug: string;
  /** 스킬 폴더 기준 파일 상대경로 (예: "SKILL.md", "references/routing/index.md", "glossary/index.md") */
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
  pluginName: string;
  name: string;
  title: string;
  description: string;
  category: string;
  role: string;
  invocation: InvocationMode;
  href: string;
  entryDoc: SkillDoc;
  playbooks: SkillDoc[];
  references: SkillDoc[];
  glossaryDocs: SkillDoc[];
  allDocs: SkillDoc[];
  docCount: number;
  lineCount: number;
  tokenEstimate: number;
}

export interface PluginInfo {
  name: string;
  displayName: string;
  version: string;
  description: string;
  category: string;
  logoUrl: string;
  suggestedPrompts: string[];
  totalDocs: number;
  totalSkillTokens: number;
}

export type SkillLayer = "orchestrator" | "reference" | "utility";

export interface SkillLinkEdge {
  source: string;
  target: string;
  count: number;
  kind: "orchestrates" | "references" | "feedback";
}

export interface SkillGlossaryLeaf {
  id: string;
  skillName: string;
  title: string;
  href: string;
  termCount: number;
}

export interface SkillGraph {
  edges: SkillLinkEdge[];
  glossaryLeaves: SkillGlossaryLeaf[];
  layerOf: Record<string, SkillLayer>;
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

function normalizeSkillKey(rawKey: string): { skillName: string; relPath: string } | null {
  const match = /(?:^|\/)skills\/([^/]+)\/(.+)$/.exec(rawKey.replace(/\\/g, "/"));
  if (!match) return null;
  return { skillName: match[1], relPath: match[2] };
}

const SKILL_MODULES = import.meta.glob<SkillMarkdownModule>("@skills/**/*.md", {
  eager: true,
});
const SKILL_SOURCES = import.meta.glob<string>("@skills/**/*.md", {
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
      /^프로젝트 AGENTS\.md에 .+? 사용이 명시되어 있거나 사용자가 명시적으로 호출했을 때 사용합니다\.\s*/,
      "",
    )
    .trim();
}

function extractHeadingTitle(raw: string, fallback: string): string {
  const withoutFm = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
  const h1 = /^#\s+(.+)$/m.exec(withoutFm);
  return h1 ? h1[1].trim() : fallback;
}

function buildSkills(): SkillEntry[] {
  const pluginName = marketJson.plugin.name;
  const declared = marketJson.skills as Record<string, SkillMarketMeta>;
  const declaredOrder = Object.keys(declared);

  const buckets = new Map<string, { relPath: string; mod: SkillMarkdownModule; raw: string }[]>();
  for (const [key, mod] of Object.entries(SKILL_MODULES)) {
    const norm = normalizeSkillKey(key);
    if (!norm) continue;
    const raw = SKILL_SOURCES[key] ?? "";
    const list = buckets.get(norm.skillName) ?? [];
    list.push({ relPath: norm.relPath, mod, raw });
    buckets.set(norm.skillName, list);
  }

  const skills: SkillEntry[] = [];

  for (const [skillName, files] of buckets) {
    const entryFile = files.find((f) => f.relPath === "SKILL.md");
    if (!entryFile) continue;

    const entryMeta = entryFile.mod.frontmatter ?? {};
    const marketMeta = declared[skillName] ?? {};
    const isInternal = Boolean(marketMeta.internal) || Boolean(entryMeta.metadata?.internal);
    if (isInternal) continue;

    const entryRaw = entryFile.raw;
    const entryTitle = entryMeta.title ?? extractHeadingTitle(entryRaw, skillName);
    const entryDesc = cleanDescription(entryMeta.description ?? entryMeta.summary ?? "");
    const invocation: InvocationMode =
      entryMeta["disable-model-invocation"] === true || marketMeta.invocation === "explicit"
        ? "explicit"
        : (marketMeta.invocation ?? "conditional");

    const entryDoc: SkillDoc = {
      pluginName,
      skillName,
      section: "entry",
      docSlug: "",
      relPath: "SKILL.md",
      repoPath: `skills/${skillName}/SKILL.md`,
      href: `/marketplace/${skillName}`,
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
    const glossaryDocs: SkillDoc[] = [];

    for (const f of primaryFiles) {
      const section: "playbooks" | "references" | "glossary" = f.relPath.startsWith("playbooks/")
        ? "playbooks"
        : f.relPath.startsWith("glossary/")
          ? "glossary"
          : "references";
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
        pluginName,
        skillName,
        section,
        docSlug,
        relPath: f.relPath,
        repoPath: `skills/${skillName}/${f.relPath}`,
        href: `/marketplace/${skillName}/${docSlug}`,
        title: meta.title ?? extractHeadingTitle(f.raw, fallbackTitle),
        summary: meta.summary ?? "",
        order: typeof meta.order === "number" ? meta.order : 99,
        group: meta.group,
        icon: meta.icon ?? (section === "glossary" ? "book" : undefined),
        meta,
        module: f.mod,
        source: f.raw,
        lineCount: f.raw.replace(/\r\n/g, "\n").split("\n").length,
        tokenEstimate: estimateTokens(f.raw),
        stacks,
      };

      if (section === "playbooks") playbooks.push(doc);
      else if (section === "glossary") glossaryDocs.push(doc);
      else references.push(doc);
    }

    const sortDocs = (a: SkillDoc, b: SkillDoc) =>
      a.order - b.order || a.docSlug.localeCompare(b.docSlug);
    playbooks.sort(sortDocs);
    references.sort(sortDocs);
    glossaryDocs.sort(sortDocs);

    const allDocs = [entryDoc, ...playbooks, ...references, ...glossaryDocs];

    skills.push({
      pluginName,
      name: skillName,
      title: entryTitle,
      description: entryDesc,
      category: marketMeta.category ?? "유틸리티",
      role: marketMeta.role ?? entryTitle,
      invocation,
      href: entryDoc.href,
      entryDoc,
      playbooks,
      references,
      glossaryDocs,
      allDocs,
      docCount: allDocs.length,
      lineCount: entryDoc.lineCount,
      tokenEstimate: entryDoc.tokenEstimate,
    });
  }

  skills.sort((a, b) => {
    const ia = declaredOrder.indexOf(a.name);
    const ib = declaredOrder.indexOf(b.name);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.name.localeCompare(b.name);
  });

  return skills;
}

export const SKILLS: SkillEntry[] = buildSkills();

export const SKILL_CATEGORIES: string[] = Array.from(new Set(SKILLS.map((s) => s.category)));

function resolveTargetSkillFromLink(
  skillName: string,
  relPath: string,
  rawHref: string,
): string | null {
  if (!rawHref || /^(https?:|mailto:|#|\/)/.test(rawHref)) return null;
  const [filePart] = rawHref.split("#");
  if (!filePart.endsWith(".md")) return null;
  const segments = [skillName, ...relPath.split("/").slice(0, -1)];
  for (const seg of decodeURI(filePart).split("/")) {
    if (!seg || seg === ".") continue;
    if (seg === "..") segments.pop();
    else segments.push(seg);
  }
  return segments[0] ?? null;
}

function buildSkillGraph(skills: SkillEntry[]): SkillGraph {
  const skillNames = new Set(skills.map((s) => s.name));
  const layerOf: Record<string, SkillLayer> = {};

  for (const skill of skills) {
    if (skill.playbooks.length > 0) {
      layerOf[skill.name] = "orchestrator";
    } else if (skill.invocation === "explicit" && skill.references.length === 0) {
      layerOf[skill.name] = "utility";
    } else {
      layerOf[skill.name] = "reference";
    }
  }

  const counts = new Map<string, number>();
  const linkRe = /\]\(([^)]+\.md(?:#[^)]*)?)\)/g;

  for (const skill of skills) {
    const sources: { relPath: string; raw: string }[] = [];
    for (const doc of skill.allDocs) {
      sources.push({ relPath: doc.relPath, raw: doc.source });
      for (const stack of doc.stacks) {
        sources.push({ relPath: stack.relPath, raw: stack.source });
      }
    }
    for (const item of sources) {
      for (const match of item.raw.matchAll(linkRe)) {
        const target = resolveTargetSkillFromLink(skill.name, item.relPath, match[1]);
        if (target && target !== skill.name && skillNames.has(target)) {
          const key = `${skill.name}->${target}`;
          counts.set(key, (counts.get(key) ?? 0) + 1);
        }
      }
    }
  }

  const edges: SkillLinkEdge[] = [];
  for (const [key, count] of counts) {
    const [source, target] = key.split("->");
    edges.push({
      source,
      target,
      count,
      kind: layerOf[source] === "orchestrator" ? "orchestrates" : "references",
    });
  }

  const orchestrator = skills.find((s) => layerOf[s.name] === "orchestrator");
  const utilities = skills.filter((s) => layerOf[s.name] === "utility");
  if (orchestrator) {
    for (const util of utilities) {
      const exists = edges.some((e) => e.source === orchestrator.name && e.target === util.name);
      if (!exists) {
        edges.push({
          source: orchestrator.name,
          target: util.name,
          count: 1,
          kind: "feedback",
        });
      }
    }
  }

  const glossaryLeaves: SkillGlossaryLeaf[] = [];
  for (const skill of skills) {
    for (const doc of skill.glossaryDocs) {
      const termCount = (doc.source.match(/^###\s+/gm) ?? []).length;
      const metaLabel = (doc.meta as { label?: string }).label;
      glossaryLeaves.push({
        id: `glossary:${skill.name}`,
        skillName: skill.name,
        title: metaLabel ? `${metaLabel} 용어집` : doc.title,
        href: doc.href,
        termCount,
      });
    }
  }

  return { edges, glossaryLeaves, layerOf };
}

export const SKILL_GRAPH: SkillGraph = buildSkillGraph(SKILLS);

export const PLUGIN: PluginInfo = {
  name: marketJson.plugin.name,
  displayName: marketJson.plugin.displayName ?? marketJson.plugin.name,
  version: marketJson.plugin.version,
  description: marketJson.plugin.description,
  category: marketJson.plugin.category ?? "Development",
  logoUrl,
  suggestedPrompts: marketJson.plugin.suggestedPrompts ?? [],
  totalDocs: SKILLS.reduce((sum, s) => sum + s.docCount, 0),
  totalSkillTokens: SKILLS.reduce((sum, s) => sum + s.tokenEstimate, 0),
};

export function findSkill(skillName: string): SkillEntry | undefined {
  return SKILLS.find((s) => s.name === skillName);
}

export function findSkillDoc(
  skillName: string,
  splat: string,
): { skill: SkillEntry; doc: SkillDoc } | undefined {
  const skill = findSkill(skillName);
  if (!skill) return undefined;
  const clean = splat.replace(/^\/+|\/+$/g, "");
  const doc = skill.allDocs.find((d) => d.docSlug === clean);
  if (!doc) return undefined;
  return { skill, doc };
}

export function skillSidebarGroups(activeSkill: SkillEntry): DocsNavGroup[] {
  const activeItems: DocsNavGroup["items"] = [
    {
      label: "SKILL.md",
      href: activeSkill.href,
      icon: "compass",
      badge: "진입",
    },
  ];

  if (activeSkill.playbooks.length > 0) {
    activeItems.push({
      label: "플레이북",
      icon: "rocket",
      children: activeSkill.playbooks.map((doc) => ({
        label: doc.title,
        href: doc.href,
        icon: doc.icon,
      })),
    });
  }

  if (activeSkill.references.length > 0) {
    const topRefs: SkillDoc[] = [];
    const componentRefs: SkillDoc[] = [];
    for (const doc of activeSkill.references) {
      if (doc.docSlug.startsWith("references/components/")) componentRefs.push(doc);
      else topRefs.push(doc);
    }
    if (topRefs.length > 0) {
      activeItems.push({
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
      activeItems.push({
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

  if (activeSkill.glossaryDocs.length > 0) {
    for (const doc of activeSkill.glossaryDocs) {
      activeItems.push({
        label: doc.title,
        href: doc.href,
        icon: "book",
        badge: "용어",
      });
    }
  }

  const otherSkills = SKILLS.filter((s) => s.name !== activeSkill.name);

  return [
    {
      title: activeSkill.name,
      items: activeItems,
    },
    {
      title: "다른 스킬",
      items: otherSkills.map((s) => ({
        label: s.name,
        href: s.href,
        icon: s.playbooks.length > 0 ? "rocket" : s.invocation === "explicit" ? "code" : "book",
      })),
    },
  ];
}

/**
 * 스킬 마크다운 내부의 상대 경로 링크(예: `../routing/index.md`, `react.md#구조`, `../../../backend-engineering/references/api-design/index.md`)를
 * 블로그 SPA 경로(`/marketplace/<skill>/...`)로 변환한다.
 */
export function resolveSkillHref(doc: SkillDoc, rawHref: string): string {
  if (!rawHref || /^(https?:|mailto:|#)/.test(rawHref)) return rawHref;
  if (rawHref.startsWith("/")) return rawHref;

  const [filePart, hash] = rawHref.split("#");
  const suffix = hash ? `#${hash}` : "";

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
    return `/marketplace/${targetSkill}${suffix}`;
  }

  const fileName = baseSegments[baseSegments.length - 1];
  const stem = fileName.replace(/\.md$/, "");
  if (STACK_SET.has(stem) && baseSegments.length >= 3) {
    const parentSlug = baseSegments.slice(1, -1).join("/");
    return `/marketplace/${targetSkill}/${parentSlug}?stack=${stem}${suffix}`;
  }

  const cleanSlug = rest.replace(/\/index\.md$/, "").replace(/\.md$/, "");
  return `/marketplace/${targetSkill}/${cleanSlug}${suffix}`;
}

export function allSkillPrerenderRoutes(): string[] {
  const routes: string[] = ["/marketplace"];
  for (const skill of SKILLS) {
    for (const doc of skill.allDocs) {
      routes.push(doc.href);
    }
  }
  return routes;
}
