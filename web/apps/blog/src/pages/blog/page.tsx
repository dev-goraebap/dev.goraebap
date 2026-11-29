import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { BLOG_POSTS, type BlogCategory } from "@/entities/blog-post";
import { DominantColorImage, PromoBannerCard } from "@/shared/ui";

export const Route = createFileRoute("/blog/")({
  component: BlogListPage,
});

const RAW_TAG_FILTERS: { id: BlogCategory | null; label: string; count: number }[] = [
  { id: null, label: "전체", count: BLOG_POSTS.length },
  {
    id: "blog",
    label: "블로그",
    count: BLOG_POSTS.filter((item) => item.category === "blog").length,
  },
  {
    id: "frontend",
    label: "프론트엔드",
    count: BLOG_POSTS.filter((item) => item.category === "frontend").length,
  },
  {
    id: "backend",
    label: "백엔드",
    count: BLOG_POSTS.filter((item) => item.category === "backend").length,
  },
];

const TAG_FILTERS = RAW_TAG_FILTERS.filter((entry) => entry.id === null || entry.count > 0);

const MARKETPLACE_PROMO = {
  imageSrc: "/banners/marketplace.jpg",
  imageAlt: "데브 고래밥 에이전트 플러그인 마켓플레이스 일러스트",
  imageColor: "#F5F1E6",
  title: "마켓플레이스",
  badge: "New",
  description:
    "Claude Code·Codex·Antigravity에서 바로 설치해 쓰는 풀스택 구현 기준과 워크플로 스킬북을 둘러보세요.",
  ctaLabel: "마켓플레이스 둘러보기",
  ctaTo: "/marketplace",
} as const;

function TagFilterGroup({
  filter,
  onChange,
  variant = "inline",
}: {
  filter: BlogCategory | null;
  onChange: (next: BlogCategory | null) => void;
  variant?: "inline" | "rail";
}) {
  return (
    <div
      role="group"
      aria-label="태그 필터"
      className={variant === "rail" ? "flex flex-wrap gap-1.5" : "flex flex-wrap gap-1.5 xl:hidden"}
    >
      {TAG_FILTERS.map((entry) => {
        const active = filter === entry.id;
        return (
          <button
            key={entry.id ?? "all"}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(entry.id)}
            className={`focus-visible:outline-ring inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.98] ${
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-foreground hover:bg-accent bg-transparent"
            }`}
          >
            <span>{entry.label}</span>
            <span
              className={
                active
                  ? "text-primary-foreground/75 font-mono text-[0.6875rem]"
                  : "text-muted-foreground font-mono text-[0.6875rem]"
              }
            >
              {entry.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function BlogListPage() {
  const [filter, setFilter] = useState<BlogCategory | null>(null);
  const items = filter ? BLOG_POSTS.filter((item) => item.category === filter) : BLOG_POSTS;

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 sm:py-16">
      <div className="flex items-start gap-12">
        <article className="min-w-0 flex-1 space-y-10">
          <header className="space-y-4">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold tracking-tight">블로그</h1>
              <p className="text-muted-foreground text-lg leading-relaxed break-keep">
                설계와 구현에 대한 생각, 프론트엔드·백엔드 아티클을 한곳에 모아 둡니다.
              </p>
            </div>
            <TagFilterGroup filter={filter} onChange={setFilter} variant="inline" />
          </header>

          <ul className="divide-border grid grid-cols-1 divide-y sm:grid-cols-2 sm:gap-6 sm:divide-y-0">
            {items.map((item) => (
              <li key={item.slug} className="py-7 first:pt-0 last:pb-0 sm:py-0">
                <Link
                  to={item.href}
                  className="group corner-squircle sm:border-border sm:hover:border-foreground/20 bg-background sm:hover:bg-muted/65 flex h-full flex-col transition-colors duration-200 sm:rounded-[28px] sm:border sm:p-3.5"
                >
                  {item.meta.thumbnail ? (
                    <DominantColorImage
                      src={item.meta.thumbnail}
                      alt={item.meta.title ?? item.slug}
                      dominantColor={item.meta.thumbnailColor}
                      className="corner-squircle aspect-[16/9] w-full rounded-[18px]"
                      imgClassName="group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="corner-squircle bg-muted/40 aspect-[16/9] w-full rounded-[18px]" />
                  )}
                  <div className="flex flex-1 flex-col gap-2 pt-4 sm:px-1.5 sm:pb-2">
                    <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
                      <span>{item.categoryLabel}</span>
                      {item.meta.date && (
                        <>
                          <span aria-hidden="true">·</span>
                          <time dateTime={item.meta.date}>{item.meta.date}</time>
                        </>
                      )}
                    </div>
                    <h2 className="text-foreground text-lg leading-snug font-semibold tracking-tight break-keep group-hover:underline group-hover:underline-offset-4">
                      {item.meta.title ?? item.slug}
                    </h2>
                    {item.meta.summary && (
                      <p className="text-muted-foreground line-clamp-2 text-sm leading-relaxed break-keep">
                        {item.meta.summary}
                      </p>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          <div className="xl:hidden">
            <PromoBannerCard {...MARKETPLACE_PROMO} />
          </div>
        </article>

        <aside
          aria-label="블로그 필터와 안내"
          className="hidden w-64 shrink-0 xl:sticky xl:top-[calc(3.5rem+2.5rem)] xl:block"
        >
          <div className="max-h-[calc(100dvh-7rem)] [scrollbar-width:none] space-y-7 overflow-y-auto pr-1 [&::-webkit-scrollbar]:hidden">
            <section aria-label="태그 필터" className="space-y-3">
              <p className="text-muted-foreground text-xs font-semibold">태그</p>
              <TagFilterGroup filter={filter} onChange={setFilter} variant="rail" />
            </section>
            <PromoBannerCard {...MARKETPLACE_PROMO} />
          </div>
        </aside>
      </div>
    </div>
  );
}
