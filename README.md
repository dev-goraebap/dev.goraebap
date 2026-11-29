# dev-goraebap

웹 앱 풀스택 구현 기준과 에이전트 워크플로 플러그인 마켓플레이스(`workflow`, `fullstack`, `common`, `market-dev`) 및 그 스킬북을 사람이 읽는 사이트([dev.goraebap.xyz](https://dev.goraebap.xyz))를 함께 관리하는 저장소입니다.

## 설계 방식

- **플러그인 폴더가 단일 원본 (제로-빌드 유니버설)**: 모든 스킬의 유일한 원본은 `plugins/<plugin>/skills/<skill>/SKILL.md`입니다. `dist/` 복제 없이 한 폴더에 Claude Code·Codex·Antigravity 매니페스트 3종이 공존하며, `scripts/market/sync-manifests.mjs`가 매니페스트와 루트 마켓플레이스 파일만 동기화합니다([ADR 0009](docs/adr/0009-plugin-first-zero-build-marketplace.md)).
- **블로그는 순수 뷰어 (마켓플레이스 · 스킬북)**: `web/apps/blog/`가 `plugins/`를 직접 읽어 `/marketplace` 마켓플레이스·스킬북·통합 용어집(`/glossary`)·검색을 렌더링하고, 사람용 에세이·아티클은 `web/apps/blog/content/blog/`에 둡니다.
- **프로세스(`workflow`)와 구현(`fullstack`)의 분리**: 전역 오케스트레이션(`goraebap-mode`)과 CLI 없는 경량 SDLC(`lean-sdlc`: `docs/specs/` · `docs/adr/` · 대화형 온보딩 · 커밋 루프)는 `workflow` 플러그인이 맡고, 웹 앱 구현 기준은 `fullstack` 플러그인이 독립적으로 맡습니다([ADR 0002](docs/adr/0002-implementation-only.md), [ADR 0010](docs/adr/0010-workflow-plugin-and-lean-sdlc.md)).
- **디자인 시스템 레지스트리**: 스타일 레시피와 프레임워크별 어댑터(React, Angular)를 [dev.goraebap.xyz/r](https://dev.goraebap.xyz/r/registry.json)에서 제공합니다.

## 저장소 구성

| 경로 | 내용 |
| --- | --- |
| `market.json` | 마켓플레이스 메타데이터 · 플러그인 티어(`core`/`experimental`) · 채널 설정 |
| `plugins/<plugin>/` | 제로-빌드 유니버설 플러그인 원본 (`workflow`, `fullstack`, `common`, `market-dev`) |
| `scripts/market/` | 공통 마켓 엔진 (`sync-manifests.mjs`, `lint.mjs`, `check-links.mjs`, `sync-local.mjs`) |
| `.claude-plugin/` · `.agents/plugins/` | Claude Code · Codex 마켓플레이스 매니페스트 (`sync-manifests.mjs` 자동 생성) |
| `web/apps/blog/` | 지침·마켓플레이스 사이트 `dev.goraebap.xyz` (React)와 블로그 글 `content/blog/` |
| `web/packages/` | 디자인 시스템 레시피(`design-system`)와 React·Angular 어댑터(`ui-react`, `ui-angular`) |
| `docs/guides/` · `docs/adr/` | 저장소 작업 가이드와 되돌리기 어려운 아키텍처 결정 기록(ADR) |

## 플러그인 · 스킬 설치

### 프로젝트 · 팀 스코프 (`npx skills`, 권장)

특정 프로젝트나 팀 저장소에 `workflow` · `fullstack` 기준을 고정해 두면 Claude Code·Codex·Antigravity·Cursor 전 에이전트에서 클론 즉시 동일한 기준으로 자동 동작합니다(`AGENTS.md`에 사용 명시).

```bash
# 경량 SDLC 워크플로 + 풀스택 기준 함께 설치
npx skills add dev-goraebap/dev.goraebap --skill goraebap-mode lean-sdlc fullstack frontend-engineering frontend-uiux backend-engineering
npx skills update
```

### Claude Code (전역 플러그인)

```bash
/plugin marketplace add dev-goraebap/dev.goraebap
/plugin install workflow@dev-goraebap
/plugin install fullstack@dev-goraebap
/plugin install common@dev-goraebap
```

### Codex (전역 플러그인)

```bash
codex plugin marketplace add dev-goraebap/dev.goraebap --ref main
codex plugin add workflow@dev-goraebap
codex plugin add fullstack@dev-goraebap
codex plugin add common@dev-goraebap
```

### Antigravity

로컬에서 `node scripts/market/sync-local.mjs`를 실행하거나 `plugins/<plugin>/` 폴더를 `~/.gemini/config/plugins/<plugin>/`에 배치하면 자동으로 로드됩니다.

`workflow`·`fullstack` 스킬은 프로젝트 `AGENTS.md`에 사용이 명시되어 있으면 자동으로 작동하며, `common:feedback`·`market-dev:skill-hotfix` 같은 액션 스킬은 명시 호출로만 실행됩니다.

## 로컬 실행과 검사

```bash
# 의존성 설치 (최초 1회)
cd web && pnpm install

# 로컬 개발 서버 (루트)
sh dev.sh

# 웹 검사 · 빌드 (web/)
pnpm check

# 마켓 매니페스트 동기화 · 정적 린트 · claude plugin validate (루트)
node scripts/market/sync-manifests.mjs
node scripts/market/lint.mjs

# 플러그인 Ablation Eval (Claude CLI)
claude plugin eval ./plugins/fullstack

# L1 정적 · 보안 · 링크 감사 (루트)
node scripts/audit-l1.mjs

# 문서 품질 점수(1~5) 현황 · AI 평가 대기 목록 점검 (루트)
node scripts/quality-audit.mjs --pending=10

# 로컬 3종 에이전트(Claude · Codex · Antigravity) 플러그인 일괄 동기화 (루트)
node scripts/market/sync-local.mjs
```

## 자동화 운영 파이프라인 (`.github/workflows/`)

- **`check.yml`**: PR 및 `main` 푸시 시 마켓 린트(`scripts/market/lint.mjs`)와 웹 린트·빌드·타입 검증
- **`deploy.yml`**: `main` 푸시 시 `dev.goraebap.xyz` 통합 빌드(블로그 + 마켓플레이스 + 레지스트리) 및 홈서버 SSH 자동 배포
- **`inbox-auto-label.yml`**: 외부 사용자가 `[inbox:*]` 제목 태그로 이슈를 열면 자동으로 `inbox:*` 라벨 부여
- **`audit-l1.yml`**: 매주 월요일 정적·보안·링크·품질 점검 → 이상 시 `inbox:audit` 이슈 갱신
- **`audit-quality.yml`**: 매주 토요일(및 수동 실행) Gemini CLI 기반 AI 문서 품질·사실 검증 증분 평가 → `docs/quality-scores.json` PR 생성
- **`audit-l2.yml`**: 매월 1일 Gemini CLI 기반 공식문서 최신화 감사 → `inbox:upgrade` 이슈 등록
- **`weekly-triage.yml`**: 매주 일요일(및 수동 실행) 신뢰된 `inbox:*` 이슈를 주간 묶음 PR 1개로 정리 + 소유자의 `@gemini-cli` PR 댓글 수정 응답
