import { BLOG_POSTS, stripMarkdownText } from "@/entities/blog-post";
import { PLUGIN, SKILLS } from "@/entities/plugin-catalog";
import { GLOSSARY_ENTRIES, stripGlossaryMarkup } from "@/shared/lib/glossary";

export const DOC_GROUPS = ["스킬", "블로그", "용어집"] as const;

export interface DocEntry {
  id: string;
  title: string;
  group: (typeof DOC_GROUPS)[number];
  href: string;
  hash?: string;
  description: string;
  keywords: string;
}

const MAX_RESULTS = 40;
const SUGGESTED_GROUPS: DocEntry["group"][] = ["스킬", "블로그"];

const DOC_ENTRIES: DocEntry[] = [
  {
    id: "/marketplace",
    group: "스킬",
    title: "마켓플레이스",
    href: "/marketplace",
    description: `${PLUGIN.name} 단일 플러그인과 공개 에이전트 스킬 ${SKILLS.length}종 카탈로그`,
    keywords: `플러그인 마켓플레이스 스킬북 설치 ${PLUGIN.name} claude codex antigravity npx skills`,
  },
  ...SKILLS.flatMap((skill) =>
    skill.allDocs.map((doc) => ({
      id: `skill:${skill.name}:${doc.docSlug || "entry"}`,
      group: "스킬" as const,
      title:
        doc.section === "entry" ? `${skill.name} — ${doc.title}` : `${doc.title} (${skill.name})`,
      href: doc.href,
      description: doc.summary || `${skill.category} · ${skill.name}`,
      keywords: [
        PLUGIN.name,
        skill.name,
        skill.category,
        skill.role,
        doc.title,
        doc.summary,
        stripMarkdownText(doc.source),
        ...doc.stacks.map((s) => stripMarkdownText(s.source)),
      ].join(" "),
    })),
  ),
  ...BLOG_POSTS.map((post) => ({
    id: `blog:${post.slug}`,
    group: "블로그" as const,
    title: post.meta.title ?? post.slug,
    href: post.href,
    description: post.meta.summary ?? "",
    keywords: `${post.categoryLabel} ${stripMarkdownText(post.source)}`,
  })),
  {
    id: "/glossary",
    group: "용어집",
    title: "통합 용어집",
    href: "/glossary",
    description: "프론트엔드·백엔드·디자인 시스템 등 스킬 전반의 아키텍처·설계 용어 모음",
    keywords: "용어집 glossary 프론트엔드 백엔드 디자인 시스템",
  },
  ...GLOSSARY_ENTRIES.map((entry) => ({
    id: `glossary:${entry.domain}:${entry.id}`,
    group: "용어집" as const,
    title: entry.korean ? `${entry.korean} (${entry.term})` : entry.term,
    href: "/glossary",
    hash: entry.id,
    description: `${entry.domainLabel} · ${stripGlossaryMarkup(entry.definition)}`,
    keywords: [
      entry.domainLabel,
      entry.category,
      entry.term,
      entry.korean ?? "",
      stripGlossaryMarkup(entry.definition),
      entry.distinction ?? "",
      ...Object.entries(entry.stacks ?? {}).flat(),
    ].join(" "),
  })),
];

function rank(entry: DocEntry, phrase: string) {
  const title = entry.title.toLowerCase();
  if (title === phrase) return 0;
  if (title.startsWith(phrase)) return 1;
  if (title.includes(phrase)) return 2;
  return 3;
}

export function searchDocs(query: string) {
  const phrase = query.trim().toLowerCase();
  if (!phrase) {
    return DOC_ENTRIES.filter((entry) => !entry.hash && SUGGESTED_GROUPS.includes(entry.group));
  }
  const terms = phrase.split(/\s+/);
  return DOC_ENTRIES.filter((entry) => {
    const text = `${entry.title} ${entry.keywords}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  })
    .map((entry, order) => ({ entry, order, score: rank(entry, phrase) }))
    .sort((a, b) => a.score - b.score || a.order - b.order)
    .slice(0, MAX_RESULTS)
    .map(({ entry }) => entry);
}
