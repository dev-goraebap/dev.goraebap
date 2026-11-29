import type { ComponentType } from "react";
import type { SystemIconName } from "@goraebap/ui-react/icons";

export type BlogCategory = "blog" | "frontend" | "backend";

interface BlogPostMeta {
  title?: string;
  summary?: string;
  category?: "frontend" | "backend";
  date?: string;
  order?: number;
  icon?: SystemIconName;
  thumbnail?: string;
  thumbnailColor?: string;
  myScore?: number;
}

interface MarkdownModule {
  default: ComponentType<{ components?: Record<string, unknown> }>;
  frontmatter?: BlogPostMeta;
}

export interface BlogPost {
  slug: string;
  category: BlogCategory;
  categoryLabel: string;
  meta: BlogPostMeta;
  module: MarkdownModule;
  source: string;
  href: string;
}

const MODULES = import.meta.glob<MarkdownModule>("/content/blog/*.{md,mdx}", { eager: true });
const SOURCES = import.meta.glob<string>("/content/blog/*.{md,mdx}", {
  query: "?raw",
  import: "default",
  eager: true,
});

const CATEGORY_LABELS: Record<BlogCategory, string> = {
  blog: "블로그",
  frontend: "프론트엔드",
  backend: "백엔드",
};

function buildPosts(): BlogPost[] {
  const list: BlogPost[] = [];
  for (const [file, module] of Object.entries(MODULES)) {
    const slug = file.replace(/^\/content\/blog\//, "").replace(/\.mdx?$/, "");
    const meta = module.frontmatter ?? {};
    const category: BlogCategory =
      meta.category === "frontend" || meta.category === "backend" ? meta.category : "blog";
    list.push({
      slug,
      category,
      categoryLabel: CATEGORY_LABELS[category],
      meta,
      module,
      source: SOURCES[file] ?? "",
      href: `/blog/${slug}`,
    });
  }
  return list.sort((a, b) => {
    const dateA = a.meta.date ?? "";
    const dateB = b.meta.date ?? "";
    if (dateA !== dateB) return dateB.localeCompare(dateA);
    const ordA = a.meta.order ?? 99;
    const ordB = b.meta.order ?? 99;
    if (ordA !== ordB) return ordA - ordB;
    return a.slug.localeCompare(b.slug);
  });
}

export const BLOG_POSTS: BlogPost[] = buildPosts();

export function findBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export function stripMarkdownText(raw: string): string {
  return raw
    .replace(/^---[\s\S]*?---\n?/, "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`[\]()|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
