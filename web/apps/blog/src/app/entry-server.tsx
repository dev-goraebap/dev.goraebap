import { renderToString } from "react-dom/server";
import { RouterProvider, createMemoryHistory } from "@tanstack/react-router";
import { BLOG_POSTS } from "@/entities/blog-post";
import { allSkillPrerenderRoutes } from "@/entities/plugin-catalog";
import { createAppRouter } from "./router/router";

export const routes = () => [
  ...allSkillPrerenderRoutes(),
  ...BLOG_POSTS.map((post) => post.href),
  "/blog",
  "/glossary",
];

export async function render(url: string) {
  const router = createAppRouter(createMemoryHistory({ initialEntries: [url] }));
  await router.load();
  return renderToString(<RouterProvider router={router} />);
}
