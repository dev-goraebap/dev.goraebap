# dev-goraebap

경량 SDLC 워크플로와 웹 앱 풀스택 구현 기준을 제공하는 단일 플러그인(`kit@dev-goraebap`) · 루트 `skills/` 마켓플레이스와 그 스킬북을 사람이 읽는 사이트(`dev.goraebap.xyz`)를 관리합니다. 지침과 문서는 한국어로 씁니다. Claude Code는 `CLAUDE.md`(`@AGENTS.md` 한 줄)를 거쳐 이 파일을 읽습니다.

| 경로 | 역할 |
| --- | --- |
| `skills/<skill>/` | 제로-빌드 유니버설 스킬 단일 원본 (`goraebap-mode/playbooks/*`, `<skill>/references/*`, `<skill>/glossary/index.md`) |
| `evals/` | 스킬 회귀 평가(`claude plugin eval`) 케이스 |
| `scripts/market/` | 공통 마켓 엔진 (`sync-manifests.mjs`, `lint.mjs`, `check-links.mjs`, `sync-local.mjs`) |
| `market.json` · `plugin.json` | 마켓 메타 · 단일 공개 플러그인(`kit`) · 스킬별 호출 정책(`conditional`/`explicit`) · `internal` 설정 |
| `web/apps/blog/` | 스킬 중심 마켓플레이스·스킬북·블로그 사이트(React). `skills/`를 직접 소비하고 `content/blog/`만 보유 |
| `web/packages/` | 디자인 시스템 레시피(`design-system`)와 React·Angular 어댑터(`ui-react`, `ui-angular`) |
| `docs/guides/` | 이 저장소 고유의 작업 가이드 (아래 표에서 필수 확인) |
| `docs/specs/` | 살아있는 기능 명세와 구현 설계 (Use-Case 3.0 · 필요 시 Lazy 생성) |
| `docs/adr/` | 되돌리기 어려운 아키텍처·제품 결정 기록(ADR) |

## 프로젝트 가이드 (작업 전 필수 읽기)

아래 경로·작업을 수정하기 전에 해당하는 가이드를 **반드시 먼저 읽습니다**.

| 대상 경로 · 작업 | 먼저 읽을 문서 |
| --- | --- |
| `skills/` 스킬 작성 · 3계층 단방향 · `scripts/market/` 동기화·린트 | `docs/guides/guidelines.md` |
| Diátaxis 분면(플레이북·아티클·레퍼런스·용어집·품질 점수) 문서 작성 | `docs/guides/diataxis.md` |
| `web/apps/blog/` 마켓플레이스·스킬북·블로그·검색·프리렌더·빌드·배포 | `docs/guides/blog.md` |
| 이슈 생성·조회 (Gitea `scripts/gitea.mjs`) | `docs/agents/issue-tracker.md` |
| 이슈 Triage 라벨 | `docs/agents/triage-labels.md` |
| 용어집(`glossary/index.md`) · ADR(`docs/adr/`) 작성 | `docs/agents/domain.md` |

## 워크플로 (경량 SDLC)

- 이 저장소는 `kit` 플러그인(`goraebap-mode`, `lean-sdlc`, `issue-management`, `agent-context`) 기준을 따르며, 프로젝트 규칙이 다르면 프로젝트 규칙을 우선합니다.
- **기능 명세 · 설계**: `docs/specs/<feature>/` (`spec.md`, `design.md`) — Use-Case 3.0 형식(기본 흐름 · 대체 흐름 · 경로별 수용 조건)을 기본으로 쓰며, 제품 동작·제약을 수정하기 전에 관련 명세를 먼저 읽고 완료 시 현재 진실로 맞춥니다.
- **결정기록(ADR)**: `docs/adr/` (기존 번호에 이어 부여) — 되돌리기 어려운 선택이나 기각한 대안을 append-only로 남깁니다. 작업 전 관련 ADR을 확인해 이미 기각한 안을 다시 제안하지 않습니다.
- **이슈 트래커**: 자체 호스팅 Gitea([goraebap.xyz/studio/dev.goraebap](https://goraebap.xyz/studio/dev.goraebap) · `scripts/gitea.mjs`). 상세 명령과 신뢰 작성자 가드레일은 `docs/agents/issue-tracker.md`, 라벨 어휘는 `docs/agents/triage-labels.md`를 따릅니다.
- **커밋 · 푸시**: 커밋은 사용자 요청 시에만 수행하며, 작업이 끝났는데 미커밋이면 명세·ADR·코드·테스트를 한 커밋으로 묶을지 1회 제안합니다. 푸시·배포·전역 설치는 별도로 요청받습니다.

## 실행과 작업 원칙

- **로컬 실행**: 루트에서 `sh dev.sh` (`web/` 의존성은 `pnpm`).
- **임시 작업 파일**: Git으로 관리하지 않는 이어받기 문서·초안·스크린샷·로그는 저장소 밖 `~/tmp/dev.goraebap/`에 둡니다. 로컬 개발 맥락이 필요하면 그 폴더의 `README.md`를 읽습니다.
- **저장소 위생 (자동 점검)**: 구조·스킬·메뉴·CI·스크립트가 바뀌었거나 커밋·푸시·배포를 요청받으면, 사용자가 따로 언급하지 않아도 `README.md`·`AGENTS.md`·`docs/guides/`·`.github/workflows/`의 정합성과 추적되지 않는 로컬 파일(`.gitignore` 대상)을 먼저 점검해 함께 정리합니다.

## 구현 기준과 프로젝트 규칙

- 이 저장소의 코드를 만들거나 고칠 때는 `frontend-engineering`, `frontend-uiux`, `backend-engineering` 기준을 따르며, 프로젝트 규칙이 다르면 프로젝트 규칙을 우선합니다.
- 스택: `react`, `angular`, `spring`
- 프로젝트 규칙 예외: 현재 없음
