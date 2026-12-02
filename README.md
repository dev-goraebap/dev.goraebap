# dev-goraebap

경량 SDLC 워크플로와 웹 앱 풀스택 구현 기준을 제공하는 단일 플러그인(`kit@dev-goraebap`) · 루트 `skills/` 마켓플레이스 및 그 스킬북을 사람이 읽는 사이트([dev.goraebap.xyz](https://dev.goraebap.xyz))를 함께 관리하는 저장소입니다.

## 설계 방식

- **루트 `skills/` 단일 원본과 단일 공개 플러그인 `kit`**: 모든 스킬의 유일한 원본은 `skills/<skill>/SKILL.md`이며, 저장소 루트 자체가 Claude Code·Codex·Antigravity 3종 에이전트가 읽는 단일 플러그인(`kit@dev-goraebap`)으로 동작합니다([ADR 0011](docs/adr/0011-single-plugin-root-skills-and-three-layer-architecture.md)).
- **3계층 단방향 스킬 구조**: 모든 작업 절차(`playbooks/*`)는 `skills/goraebap-mode/`에 중앙 집중하고, 나머지 스킬은 기준(`references/*`)과 최하위 용어집(`glossary/index.md`)으로 분리해 `playbooks → references → glossary` 단방향을 린터로 강제합니다.
- **로컬 유틸리티의 동일 `skills/` 격리**: `skills/skill-hotfix/`처럼 개인 로컬 전용 스킬도 같은 `skills/`에 두되, `metadata: { internal: true }`와 `.claude-plugin/plugin.json` 공개 스킬 명시 배열로 `npx skills`·플러그인 설치·사이트 노출을 차단합니다.
- **블로그는 순수 뷰어 (스킬 중심 마켓플레이스 · 스킬북)**: `web/apps/blog/`가 루트 `skills/`를 직접 읽어 `/marketplace` 스킬 중심 카탈로그·스킬북·통합 용어집(`/glossary`)·검색을 렌더링하고, 사람용 에세이·아티클은 `web/apps/blog/content/blog/`에 둡니다.
- **디자인 시스템 레지스트리**: 스타일 레시피와 프레임워크별 어댑터(React, Angular)를 [dev.goraebap.xyz/r](https://dev.goraebap.xyz/r/registry.json)에서 제공합니다.

- **이슈 관리**: `issue-management`가 저장소별 트래커 연결, 기본 트리아지 라벨 매핑 및 이슈 기록 규약을 소유합니다. `goraebap-mode`의 플레이북에서 이를 실행하고 `lean-sdlc`의 명세·ADR을 연결합니다.

## 저장소 구성

| 경로 | 내용 |
| --- | --- |
| `market.json` · `plugin.json` | 마켓 메타데이터 · 단일 플러그인(`kit`) · 스킬별 호출 정책(`conditional`/`explicit`) · `internal` 설정 |
| `skills/<skill>/` | 제로-빌드 유니버설 스킬 원본 (`goraebap-mode`, `lean-sdlc`, `issue-management`, `agent-context`, `frontend-uiux`, `frontend-engineering`, `backend-engineering`, `feedback`, 비공개 `skill-hotfix`) |
| `evals/` | 스킬 실행 평가(`claude plugin eval`) 케이스 |
| `scripts/market/` | 공통 마켓 엔진 (`sync-manifests.mjs`, `lint.mjs`, `check-links.mjs`, `sync-local.mjs`) |
| `.claude-plugin/` · `.codex-plugin/` · `.agents/plugins/` | Claude Code · Codex 플러그인 및 마켓플레이스 매니페스트 (`sync-manifests.mjs` 자동 생성) |
| `web/apps/blog/` | 지침·마켓플레이스 사이트 `dev.goraebap.xyz` (React)와 블로그 글 `content/blog/` |
| `web/packages/` | 디자인 시스템 레시피(`design-system`)와 React·Angular 어댑터(`ui-react`, `ui-angular`) |
| `docs/guides/` · `docs/specs/` · `docs/adr/` | 저장소 작업 가이드, 살아있는 기능 명세(Use-Case 3.0), 아키텍처 결정 기록(ADR) |

## 플러그인 · 스킬 설치

### 프로젝트 · 팀 스코프 (`npx skills`, 권장)

프로젝트 저장소에 원하는 스킬만 골라 설치하거나 전체 공개 스킬을 설치하면 Claude Code·Codex·Antigravity·Cursor 전 에이전트에서 클론 즉시 같은 기준으로 동작합니다(`internal: true` 로컬 스킬은 자동 제외).

```bash
# 공개 스킬 전체 설치
npx skills add dev-goraebap/dev.goraebap

# 필요한 스킬만 선택 설치
npx skills add dev-goraebap/dev.goraebap --skill goraebap-mode lean-sdlc issue-management frontend-engineering

# 최신 기준 업데이트
npx skills update
```

### Claude Code (단일 전역 플러그인)

```bash
/plugin marketplace add dev-goraebap/dev.goraebap
/plugin install kit@dev-goraebap
```

### Codex (단일 전역 플러그인)

```bash
codex plugin marketplace add dev-goraebap/dev.goraebap --ref main
codex plugin add kit@dev-goraebap
```

### Antigravity

로컬에서 `node scripts/market/sync-local.mjs`를 실행하면 `~/.gemini/config/plugins/kit/`으로 일괄 동기화됩니다.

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

# L1 정적 · 보안 · 링크 감사 (루트)
node scripts/audit-l1.mjs

# 문서 품질 점수(1~5) 현황 · AI 평가 대기 목록 점검 (루트)
node scripts/quality-audit.mjs --pending=10

# 로컬 3종 에이전트(Claude · Codex · Antigravity) 일괄 동기화 (루트)
node scripts/market/sync-local.mjs
```

## 자동화 운영 파이프라인 (`.github/workflows/` · Gitea)

- **`check.yml`**: PR 및 `main` 푸시 시 마켓 린트(`scripts/market/lint.mjs`)와 웹 린트·빌드·타입 검증
- **`deploy.yml`**: `main` 푸시 시 `dev.goraebap.xyz` 통합 빌드(블로그 + 마켓플레이스 + 레지스트리) 및 홈서버 SSH 자동 배포
- **`inbox-auto-label.yml`**: 외부 사용자가 `[inbox:*]` 제목 태그로 이슈를 열면 자동으로 `inbox:*` 라벨 부여
- **정기 감사 · 트리아지 (홈서버 Paseo + Gitea `goraebap.xyz/studio/dev.goraebap`)**: 주간 L1 감사·문서 품질 평가·트리아지·월간 공식문서 점검은 홈서버 Paseo 스케줄이 `scripts/gitea.mjs`로 Gitea 이슈·Draft PR을 생성해 운영합니다. `.github/workflows/`의 `audit-l1.yml` · `audit-quality.yml` · `audit-l2.yml` · `weekly-triage.yml`은 수동 실행(`workflow_dispatch`) 백업용으로 유지합니다.
