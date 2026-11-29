import { useMemo } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { buttonVariants } from "@goraebap/ui-react/components/button";
import { BlogArticle, findBlogPost } from "@/entities/blog-post";
import { useRegisterMobileToc } from "@/shared/lib/mobile-doc-bar";
import {
  DominantColorImage,
  PageState,
  TableOfContents,
  extractHeadingsFromMarkdown,
} from "@/shared/ui";

export const Route = createFileRoute("/blog/$slug/")({
  component: BlogPostPage,
});

function BlogPostPage() {
  const { slug } = Route.useParams();
  const post = findBlogPost(slug);
  const headings = useMemo(() => extractHeadingsFromMarkdown(post?.source ?? ""), [post?.source]);
  useRegisterMobileToc(headings);

  if (!post) {
    return (
      <PageState
        kind="not-found"
        title="글을 찾을 수 없습니다"
        action={
          <Link to="/blog" className={buttonVariants({ variant: "outline", size: "sm" })}>
            블로그 목록으로 돌아가기
          </Link>
        }
      />
    );
  }

  return (
    <div className="mx-auto flex max-w-5xl items-start justify-center gap-12 px-6 py-12">
      <div className="max-w-3xl min-w-0 flex-1 space-y-6">
        <div className="text-muted-foreground flex items-center gap-2 text-sm">
          <span>{post.categoryLabel}</span>
          {post.meta.date && (
            <>
              <span aria-hidden="true">·</span>
              <time dateTime={post.meta.date}>{post.meta.date}</time>
            </>
          )}
        </div>
        {post.meta.thumbnail && (
          <DominantColorImage
            src={post.meta.thumbnail}
            alt={post.meta.title ?? post.slug}
            dominantColor={post.meta.thumbnailColor}
            loading="eager"
            className="corner-squircle aspect-[16/9] w-full rounded-[22px]"
          />
        )}
        <BlogArticle post={post} />
      </div>

      {headings.length > 0 && (
        <aside
          aria-label="글 목차"
          className="hidden w-52 shrink-0 xl:sticky xl:top-[calc(3.5rem+2.5rem)] xl:block"
        >
          <div className="max-h-[calc(100dvh-7rem)] [scrollbar-width:none] overflow-y-auto pr-1 [&::-webkit-scrollbar]:hidden">
            <TableOfContents items={headings} />
          </div>
        </aside>
      )}
    </div>
  );
}
