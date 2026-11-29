# Workflow 플러그인

프로젝트의 기술 스택에 묶이지 않고 **전역 작업 흐름(어떻게 일하고 기록할 것인가)**을 관리하는 제로-빌드 유니버설 플러그인입니다. 최상위 진입 오케스트레이터(`goraebap-mode`)와 CLI 없이 순수 마크다운·Git만으로 돌아가는 경량 SDLC(`lean-sdlc`)를 제공합니다.

## 포함 스킬 (조건부 자동 · 프로젝트 스코프 권장)

모든 스킬은 프로젝트 `AGENTS.md`에 `workflow` 기준 사용이 명시되어 있거나 사용자가 직접 호출했을 때 동작합니다.

| 스킬 | 역할 |
| --- | --- |
| `goraebap-mode` | 최상위 전역 오케스트레이터 — 프로젝트 `AGENTS.md`·`docs/` 확인, 온보딩 유도, 경량 SDLC 루프 실행, 설치된 도메인 플러그인(`fullstack` 등) 동적 라우팅 |
| `lean-sdlc` | CLI 없는 경량 SDLC — 대화형 온보딩(`AGENTS.md`에 `docs/specs`·`docs/adr` 연결), Use-Case 3.0 기반 살아있는 기능 명세(`docs/specs/`), 불변 결정기록(`docs/adr/`), 결정 단위 커밋 루프, 얇은 `AGENTS.md` 구성 |

## 핵심 원칙

1. **도메인 플러그인과 분리된 프로세스 계층**: `workflow`는 요구사항·설계·결정기록·커밋 루프를 맡고, 실제 코드 구현 기준은 프로젝트에 설치된 도메인 플러그인(`fullstack` 등)에 위임합니다. 웹 앱이 아닌 CLI·라이브러리·문서 저장소에서도 단독으로 사용할 수 있습니다.
2. **CLI 없는 순수 마크다운과 Git**: 별도 CLI, ID 발급기, 로컬 브라우저 서버 없이 `docs/specs/<feature>/`와 `docs/adr/NNNN-<slug>.md` 마크다운 파일과 일반 상대 링크만 사용합니다.
3. **대화형 온보딩과 점진적 도입**: 처음 적용할 때 저장소를 먼저 탐색하고 기본 권장 구조를 제안해 사용자 확인을 거쳐 `AGENTS.md`에 연결합니다. 빈 폴더를 미리 만들지 않고 실제로 손대는 기능과 결정부터 기록합니다.
4. **현재 진실과 결정 이유의 분리**: 명세(`docs/specs/`)에는 지금 유효한 동작과 구조만 유지하고, 왜 바꿨는지와 검토 후 기각한 대안은 `docs/adr/`에 append-only로 남깁니다.

## 사용 방법

```bash
# 프로젝트 스코프 설치 (권장)
npx skills add dev-goraebap/dev.goraebap --skill goraebap-mode lean-sdlc
```

Claude Code·Codex·Antigravity에서 `dev-goraebap` 마켓플레이스의 `workflow` 플러그인을 설치한 뒤, 작업 시작 시 `/goraebap-mode`를 호출하거나 프로젝트 `AGENTS.md`에 `workflow` 사용을 명시해 활용합니다. 지침 마찰이나 개선 제안은 `common` 플러그인의 `/common:feedback` 스킬로 남길 수 있습니다.
