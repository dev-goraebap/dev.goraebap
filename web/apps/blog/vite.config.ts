import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import mdx from "@mdx-js/rollup";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMdxFrontmatter from "remark-mdx-frontmatter";
import { defineConfig, type PluginOption } from "vite";
import { renderBrandMarkSvg } from "./src/shared/ui/brand-mark-geometry";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../../..");
const PLUGINS_ROOT = path.resolve(REPO_ROOT, "plugins");
const BLOG_RESOLVE_ANCHOR = path.resolve(__dirname, "src/app/entry.tsx");
const BRAND_DRAW_CSS_PATH = path.resolve(__dirname, "src/shared/ui/brand-draw.css");

// 정적 부트 스플래시(index.html)에 React BrandMark와 동일한 SVG·그리기 CSS 원본을 주입해 중복을 없앤다.
const brandSplashPlugin: PluginOption = {
  name: "brand-splash-inline",
  transformIndexHtml(html) {
    const drawCss = fs.readFileSync(BRAND_DRAW_CSS_PATH, "utf8");
    return html
      .replace("/* <!--brand-draw-css--> */", drawCss)
      .replace("<!--brand-mark-->", renderBrandMarkSvg("splash-logo brand-draw-loop"));
  },
};

// web/ 밖의 plugins/ 마크다운이 컴파일될 때 react/jsx-runtime을 blog 앱 기준으로 해석하게 한다(SSR 단일 React 보장).
const pluginsJsxResolvePlugin: PluginOption = {
  name: "plugins-jsx-resolve",
  async resolveId(source, importer, options) {
    if (
      importer &&
      path.resolve(importer).startsWith(PLUGINS_ROOT) &&
      (source === "react" || source.startsWith("react/"))
    ) {
      return this.resolve(source, BLOG_RESOLVE_ANCHOR, { ...options, skipSelf: true });
    }
    return null;
  },
};

// 프로덕션 클라이언트 빌드 직후 dist/sw.js에 결정적 빌드 해시를 주입해 배포마다 캐시를 갱신한다.
const pwaServiceWorkerPlugin: PluginOption = {
  name: "pwa-sw-version",
  apply: "build",
  closeBundle() {
    const distDir = path.resolve(__dirname, "dist");
    const swPath = path.join(distDir, "sw.js");
    const indexPath = path.join(distDir, "index.html");
    if (!fs.existsSync(swPath) || !fs.existsSync(indexPath)) return;
    const source = fs.readFileSync(swPath, "utf8");
    if (!source.includes("__PWA_CACHE_VERSION__")) return;
    const hash = crypto
      .createHash("sha256")
      .update(fs.readFileSync(indexPath))
      .digest("hex")
      .slice(0, 8);
    fs.writeFileSync(swPath, source.replaceAll("__PWA_CACHE_VERSION__", hash), "utf8");
  },
};

const mdxPlugin = mdx({
  mdExtensions: [".md"],
  // content/ 및 plugins/ 안의 마크다운만 컴파일하고, ?raw로 읽는 파일은 글자 그대로 둔다.
  include: /[\\/](?:content|plugins)[\\/].*\.mdx?$/,
  remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter, remarkGfm],
});

const rawMdxTransform = typeof mdxPlugin.transform === "function" ? mdxPlugin.transform : undefined;

const contentMdxPlugin = {
  ...mdxPlugin,
  enforce: "pre",
  transform(code: string, id: string) {
    if (id.includes("?raw") || !rawMdxTransform) return null;
    return rawMdxTransform.call(this as never, code, id);
  },
} as unknown as PluginOption;

export default defineConfig({
  plugins: [
    brandSplashPlugin,
    pluginsJsxResolvePlugin,
    pwaServiceWorkerPlugin,
    contentMdxPlugin,
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
      routesDirectory: "./src/pages",
      generatedRouteTree: "./src/app/router/routeTree.gen.ts",
      indexToken: "page",
      routeFileIgnorePattern: "^(api|model|lib|config|index\\.ts)$",
    }),
    react({ include: /\.(mdx?|[jt]sx?)$/ }),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@plugins": PLUGINS_ROOT,
      "@repo": REPO_ROOT,
    },
  },
  server: {
    port: 5175,
    fs: {
      allow: [REPO_ROOT],
    },
  },
});
