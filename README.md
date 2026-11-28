# dev-goraebap

웹 앱 풀스택 구현 기준 플러그인 **`fullstack`**(`goraebap-mode`, `frontend-engineering`, `frontend-uiux`, `backend-engineering`, `feedback`)과 같은 기준을 사람이 읽는 사이트([dev.goraebap.xyz](https://dev.goraebap.xyz))를 함께 관리하는 저장소입니다.

## 설계 방식

- **단일 원본에서 사이트와 플러그인을 함께**: 지침 글의 원본은 `web/apps/blog/content/`입니다. 같은 문서가 사이트 페이지가 되고, `plugins/fullstack/`에서 빌드하면 Claude Code·Codex·Antigravity용 `fullstack` 플러그인과 마켓플레이스 파일이 생성됩니다.
- **Diátaxis 분면과 공통·스택 분리**: 튜토리얼·플레이북·아티클·레퍼런스·용어집으로 나누고, 특정 프레임워크에 묶이지 않는 공통 기준(`index.md`)과 스택 구현(`react-tanstack`·`angular`·`springboot`)을 파일로 분리합니다.
- **명시 호출 전용 · 구현 기준 집중**: 모든 스킬은 의도치 않게 개입하지 않도록 명시 호출 전용으로 패키징합니다. 요구사항·명세·리뷰 같은 작업 절차는 외부 하네스에 맡깁니다([ADR 0002](docs/adr/0002-implementation-only.md)).
- **디자인 시스템 레지스트리**: 스타일 레시피와 프레임워크별 어댑터(React, Angular)를 [dev.goraebap.xyz/r](https://dev.goraebap.xyz/r/registry.json)에서 제공합니다.

## 저장소 구성

| 경로 | 내용 |
| --- | --- |
| `web/apps/blog/` | 지침 사이트 `dev.goraebap.xyz` (React)와 지침 단일 원본 `content/` |
| `plugins/fullstack/` | `content/`에서 Claude·Codex·Antigravity용 `fullstack` 플러그인 빌드·검사 (`dist/` 커밋) |
| `.claude-plugin/` · `.agents/plugins/` | Claude Code · Codex 마켓플레이스 매니페스트 |
| `web/apps/react-tanstack-demo/` | React 어댑터(`ui-react`) 라이브 데모 앱 (블로그 iframe 연동) |
| `web/apps/angular-demo/` | Angular 어댑터(`ui-angular`) 라이브 데모 앱 (블로그 iframe 연동) |
| `web/packages/` | 디자인 시스템 레시피(`design-system`)와 React·Angular 어댑터(`ui-react`, `ui-angular`) |
| `docs/guides/` · `docs/adr/` | 저장소 작업 가이드와 되돌리기 어려운 아키텍처 결정 기록(ADR) |

## 플러그인 설치

### Claude Code

저장소 루트의 `.claude-plugin/marketplace.json`을 통해 설치합니다.

```bash
/plugin marketplace add dev-goraebap/dev.goraebap
/plugin install fullstack@dev-goraebap
```

### Codex

저장소 루트의 `.agents/plugins/marketplace.json`을 통해 `fullstack` 플러그인을 활성화합니다.

### Antigravity

`plugins/fullstack/dist/antigravity/plugins/fullstack/` 디렉토리를 `~/.gemini/config/plugins/fullstack/`에 배치하면 자동으로 로드됩니다.

설치 후 필요에 따라 `/fullstack:goraebap-mode`, `/fullstack:frontend-engineering`, `/fullstack:frontend-uiux`, `/fullstack:backend-engineering`, `/fullstack:feedback`을 명시 호출해 사용합니다.

## 로컬 실행과 검사

```bash
# 의존성 설치 (최초 1회)
cd web && pnpm install
cd ../plugins/fullstack && npm ci

# 로컬 개발 서버 (루트)
sh dev.sh [all|blog|react-demo|angular-demo]

# 웹 검사 · 빌드 (web/)
pnpm lint && pnpm typecheck && pnpm build

# 플러그인 빌드 · 검사 (plugins/fullstack/)
npm run build && npm run check

# L1 정적 · 보안 · 링크 감사 (루트)
node scripts/audit-l1.mjs

# 문서 품질 점수(1~5) 현황 · AI 평가 대기 목록 점검 (루트)
node scripts/quality-audit.mjs --pending=10

# 로컬 3종 에이전트(Claude · Codex · Antigravity) 플러그인 일괄 동기화 (루트)
node scripts/sync-local-plugins.mjs
```

## 자동화 운영 파이프라인 (`.github/workflows/`)

- **`check.yml`**: PR 및 `main` 푸시 시 플러그인·웹 린트·타입·빌드 검증
- **`deploy.yml`**: `main` 푸시 시 `dev.goraebap.xyz` 통합 빌드 및 홈서버 SSH 자동 배포
- **`audit-l1.yml`**: 매주 월요일 정적·보안·링크·품질 점검 → 이상 시 `inbox:audit` 이슈 갱신
- **`audit-quality.yml`**: 매주 토요일(및 수동 실행) Gemini CLI 기반 AI 문서 품질·사실 검증 증분 평가 → `docs/quality-scores.json` PR 생성
- **`audit-l2.yml`**: 매월 1일 Gemini CLI 기반 공식문서 최신화 감사 → `inbox:upgrade` 이슈 등록
- **`weekly-triage.yml`**: 매주 일요일(및 수동 실행) 신뢰된 `inbox:*` 이슈를 주간 묶음 PR 1개로 정리 + 소유자의 `@gemini-cli` PR 댓글 수정 응답
