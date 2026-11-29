# 사이트 (`web/apps/blog`)

`web/apps/blog`는 스킬 중심 마켓플레이스·스킬북과 블로그를 사람이 읽는 사이트(`dev.goraebap.xyz`)입니다. 메뉴 목록과 공간 정의는 `src/shared/config/site-menus.ts` 한 곳에 있고, 헤더·랜딩·푸터가 모두 이것을 읽습니다.

- 고정 헤더 메뉴 (`SITE_MENUS`, 랜딩 페이지·헤더·푸터 공통):
  - **`블로그`** (`/blog`): `content/blog/*.{md,mdx}` 글 카드 목록 + 마켓플레이스 배너
  - **`마켓플레이스`** (`/marketplace`): 루트 `skills/` 원본에서 자동 생성되는 스킬 중심 카탈로그(단일 플러그인 `kit@dev-goraebap` 통설치 + 개별 스킬 카드·카테고리 필터·`npx skills` 복사)와 스킬북(`/marketplace/<skill>/...`). 통합 용어집(`/glossary`)은 마켓플레이스·사이드바에서 진입합니다.
- 상단 우측 유틸리티: 디자인 설정, 통합 검색(`Cmd+K`)

## 콘텐츠 로더

- **스킬 카탈로그 (`src/entities/plugin-catalog/`)**: `market.json`과 `skills/**/*.md`를 Vite `@skills` 별칭으로 직접 읽어 공개 스킬 목록(`metadata.internal: true` 제외), 스킬북 사이드바(`playbooks` · `references` · `glossary`), 범용 스택 전환기, 검색 인덱스, 정적 프리렌더 경로를 자동 생성합니다.
- **블로그 글 (`src/entities/blog-post/`)**: `content/blog/*.{md,mdx}`를 읽어 렌더링합니다.
- **통합 용어집 (`src/shared/lib/glossary.ts`)**: `skills/*/glossary/*.md`를 직접 파싱해 `/glossary` 4열 테이블 뷰와 본문 용어 팝오버에 연결합니다.

## 주의 사항

- 정적 프리렌더(`scripts/prerender.mjs`)는 모든 대상 경로가 `<article>` 요소를 렌더링해야 통과합니다.
- 정적 프리렌더 대상 컴포넌트는 모듈 로드나 렌더 중에 `window`·`document`·`localStorage`를 직접 참조하지 않습니다.
- PWA 매니페스트·아이콘·서비스 워커 원본은 `public/manifest.webmanifest`, `public/icons/`, `public/sw.js`에 두고 `src/app/pwa.ts`에서 프로덕션 등록을 맡습니다.

## 실행과 검사

- 로컬 개발: 루트에서 `sh dev.sh`
- 검사·빌드: `web/`에서 `pnpm check` (`lint`, `format:check`, `knip`, `typecheck`, `build`)

## 배포

사용자가 요청한 범위에서만 루트에서 `deploy/blog.sh`로 배포합니다(`deploy/blog.sh <ref>`, `--local`, `--rollback`).
