# 플러그인 폴더를 단일 정본으로 삼는 제로-빌드 유니버설 마켓플레이스

스킬의 유일한 정본(Source of Truth)은 `plugins/<plugin>/skills/<skill>/SKILL.md`이며, `plugins/<plugin>/` 폴더 자체가 Claude Code·Codex·Antigravity 3종 에이전트가 바로 읽는 **유니버설 플러그인(제로-빌드, `dist/` 없음)**으로 운영합니다. 블로그(`web/apps/blog/`)는 플러그인 원본을 건드리지 않고 그대로 읽어 시각화하는 **순수 뷰어(마켓플레이스·스킬북)**로 역할을 뒤집습니다.

이 결정은 **ADR 0005(블로그 `content/` 원본 및 빌드 산출물 커밋)**를 대체하며, **ADR 0008(사이트 메뉴 구성)**의 헤더 메뉴를 공간 전환기 없이 **블로그(`/blog`) · 마켓플레이스(`/marketplace`)** 2개 고정 메뉴로 재편합니다.

## 핵심 규칙

1. **제로-빌드 유니버설 폴더(`dist/` 제거)**: 한 플러그인 폴더 안에 `plugin.json`(Antigravity), `.claude-plugin/plugin.json`(Claude), `.codex-plugin/plugin.json`(Codex)과 각 스킬의 `SKILL.md`(Claude 명시 호출 잠금 + Antigravity 안내 문구), `agents/openai.yaml`(Codex 명시 호출 잠금)을 공존시킵니다. 루트 `.claude-plugin/marketplace.json`과 `.agents/plugins/marketplace.json`은 `./plugins/<plugin>`을 직접 가리킵니다.
2. **순수 마크다운 스킬과 블로그 콘텐츠 경계**: `plugins/` 안에는 MDX(`<Slot>/<Fill>`, `<Demo>`, `<Story>`, `<Diagram>`)와 블로그 전용 메타데이터(`thumbnail` 등)를 두지 않습니다. `frontend-uiux`도 `frontend-engineering`·`backend-engineering`과 동일하게 순수 마크다운(`index.md` 공통 + `react.md`·`angular.md` 스택 파일)으로 통일합니다. 사람용 설계 배경 에세이(`articles/`)는 `web/apps/blog/content/blog/`로 통합하고, 반대로 도메인 용어 계약인 용어집(`glossary/`)은 각 도메인 스킬의 `reference/glossary.md`로 편입해 에이전트와 사이트(`/glossary`·팝오버)가 같은 원본을 공유합니다. 블로그 내 디자인 시스템 라이브 데모 앱(`react-tanstack-demo`, `angular-demo`)은 제거하고, 실제 제품 프로젝트에서 컴포넌트를 실전 검증하며 레시피와 지침을 다듬습니다.
3. **단일 공개 레포 출발 + 비공개 확장 구멍**: 당장은 `dev.goraebap` 단일 레포로 운영하되, 로컬 동기화·핫픽스 도구가 `~/.config/goraebap-market/sources.json` 레지스트리 목록을 읽게 해 추후 비공개 개인 레포가 필요해질 때 설정 1줄로 확장합니다.
4. **공통 마켓 엔진과 품질 루프**: 빌드·검사 스크립트를 `plugins/fullstack/`에서 공통 엔진(`scripts/market/`)으로 분리합니다. 정적 린터(`lint.mjs` + `claude plugin validate`)와 플러그인별 실행 평가(`plugins/<plugin>/evals/`, `claude plugin eval` 기반 With/Without Ablation)를 표준 게이트로 둡니다.
5. **외부 사용자 피드백과 로컬 핫픽스 분리**: `feedback` 스킬은 `plugins/common/skills/feedback`으로 독립시키고, 외부 사용자 권한 실패가 나는 `--label` 대신 제목 태그(`[inbox:*]`) + Actions 자동 라벨링 및 `gh` 미설치 시 GitHub Issue Prefill URL 폴백을 제공합니다. 다른 프로젝트에서 `dev.goraebap`을 직접 고치는 로컬 전용 핫픽스(`worktree` + 기밀 린트 + 로컬 동기화)는 로컬 설정 파일(`sources.json`) 기반 유틸리티 스킬로 분리합니다.
6. **Skills over MCP 대비**: `plugins/<plugin>/skills/`를 순수 Agent Skills 표준으로 유지하고 `plugin.json`/마켓 메타에 버전과 채널 개념을 둠으로써, 추후 Claude·Codex·Antigravity가 `io.modelcontextprotocol/skills`를 공통 지원할 때 MCP 서버 어댑터 1개만 추가해 전환할 수 있게 합니다.

## 검토한 안

- **블로그 `content/`를 원본으로 유지하고 `dist/`만 3벌 → 1벌 축소**: 일반 스킬과 문서 컴파일형 스킬(`fullstack`)로 규칙이 이원화되고, MDX 변환기와 `dist/` 커밋 부담이 계속 남습니다.
- **개인 비공개 마켓 레포를 처음부터 별도 생성**: 비공개 전용 스킬이 아직 적은 단계에서 레포·CI·승격 절차가 2배로 늘어 과설계가 됩니다. `sources.json` 배열 구조로 확장 구멍만 열어두는 편이 가볍습니다.
- **블로그를 Astro로 전면 재작성**: 순수 문서 사이트로는 Astro가 가볍지만, 이미 프리렌더·PWA·통합 검색이 완성되어 있고 `web/apps/blog`가 `@goraebap/ui-react`와 `react-tanstack` 기준의 실증 앱 역할을 맡으므로 React를 유지합니다.
- **블로그에 디자인 시스템 라이브 데모 유지**: MDX `<Slot>/<Fill>`·데모 앱 2종 유지 비용이 크고 스킬 순수성을 해칩니다. 실제 제품 프로젝트에서 컴포넌트를 실전 검증한 뒤 필요할 때 별도 사이드카로 복원합니다.
