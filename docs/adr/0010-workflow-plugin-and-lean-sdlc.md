# 전역 오케스트레이터와 경량 SDLC를 `workflow` 플러그인으로 분리한다

## 맥락

기존에는 최상위 오케스트레이터(`goraebap-mode`)와 프로젝트 에이전트 문서 규약(`project-agent-docs`)이 웹 앱 구현 기준 플러그인(`fullstack`) 안에 묶여 있었다. 이 때문에 웹 풀스택이 아닌 프로젝트(CLI · 라이브러리 · 문서 · 인프라 등)에서 `goraebap-mode`로 전체 스킬을 조합하거나, 과거 Gitifact에서 시도했던 살아있는 명세·결정기록·커밋 루프를 CLI 없이 가볍게 적용하려 할 때 `fullstack`에 종속되는 경계 충돌이 생겼다.

## 결정

1. **프로세스 계층(`workflow`)과 구현 계층(`fullstack`) 분리**: 최상위 진입 오케스트레이터(`goraebap-mode`)와 CLI 없는 경량 SDLC(`lean-sdlc`)를 별도 `core` 플러그인 `plugins/workflow/`(`invocation: conditional`)로 분리한다.
2. **경량 SDLC의 기본 규약**: 별도 CLI·발급 ID·로컬 브라우저 없이 일반 마크다운과 Git만 사용한다. 기능 명세·설계는 `docs/specs/<feature>/`, 불변 결정기록은 `docs/adr/NNNN-<slug>.md`에 두고, 빈 폴더를 미리 만들지 않는 Lazy 생성과 점진적 도입을 기본으로 삼는다.
3. **대화형 온보딩**: `lean-sdlc`에 저장소 탐색 → 기본 권장안 제시·확인 → `AGENTS.md` 워크플로 블록 초안 승인 → 반영 순서로 동작하는 대화형 온보딩 플레이북을 둔다.
4. **`fullstack` 단독 사용 유지**: `plugins/fullstack/`에서는 `goraebap-mode`를 제거하고 웹 풀스택 전용 진입 스킬 `fullstack`(모노레포 구성 · 풀스택 기능 추가 · 3개 도메인 라우팅)을 둔다. `workflow` 없이 `fullstack`만 설치해도 그대로 동작한다.

이 결정은 **ADR 0002(`fullstack`의 구현 기준 집중)**의 정신을 유지하면서, 프로세스·명세·결정기록을 별도 `workflow` 플러그인으로 분리해 확장하는 보완 결정이다.

## 검토한 대안

- **`core` 플러그인 하나에 `goraebap-mode`, `lean-sdlc`, `feedback`을 전부 통합**: 명시 호출 전용(`explicit`)인 `feedback`과 조건부 자동(`conditional`)인 `goraebap-mode`·`lean-sdlc`가 한 플러그인에 섞여 `market.json`의 호출 정책이 어긋나므로 기각.
- **`common`에 `goraebap-mode`를 두고 `sdlc`를 별도 플러그인으로 분리**: 마찬가지로 `common`의 `explicit` 잠금 정책과 충돌하고 기본 설치 플러그인 수가 늘어나므로 기각.
- **Gitifact CLI를 그대로 플러그인에 동봉**: CLI 버전·런처·ID 발급·전용 뷰어 유지 비용이 크고, 에이전트 마크다운 파일과 Git만으로 핵심 가치(현재 진실 명세 + 기각 대안 ADR + 결정 단위 커밋)를 더 가볍게 얻을 수 있어 기각.
