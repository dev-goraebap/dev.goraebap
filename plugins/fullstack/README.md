# Fullstack 플러그인

웹 앱 풀스택 구현 기준을 진입 스킬(`fullstack`)과 `<도메인>-<영역>` 스킬 3개로 묶은 제로-빌드 유니버설 플러그인입니다. 별도 빌드 산출물 없이 이 폴더 자체가 Claude Code·Codex·Antigravity 3종 에이전트와 [dev.goraebap.xyz](https://dev.goraebap.xyz/marketplace/fullstack) 스킬북의 단일 원본으로 동작합니다.

전역 오케스트레이션(`goraebap-mode`)과 경량 SDLC(`docs/specs/` · `docs/adr/` · 커밋 루프)는 `workflow` 플러그인이 맡고, `fullstack`은 웹 앱 구현 기준에 집중합니다. `workflow` 없이 `fullstack`만 단독 설치해도 모든 플레이북과 도메인 스킬이 그대로 동작합니다.

## 포함 스킬 (조건부 자동 · 프로젝트 스코프 권장)

모든 스킬은 프로젝트 `AGENTS.md`에 `fullstack` 기준 사용이 명시되어 있거나 사용자가 직접 호출했을 때 동작합니다. 팀 프로젝트나 특정 저장소에 적용할 때는 `npx skills add dev-goraebap/dev.goraebap`으로 프로젝트 `.agents/skills/`에 설치해 커밋하면 Claude Code·Codex·Antigravity·Cursor에서 동일하게 작동합니다.

| 스킬 | 역할 | 주요 스택 파일 |
| --- | --- | --- |
| `fullstack` | 웹 풀스택 진입점 — 프로젝트 `AGENTS.md`·`docs/` 확인, 모노레포 구성·풀스택 기능 추가 플레이북 실행, 도메인 스킬 조합 | 공통 (하위 스킬로 위임) |
| `frontend-uiux` | 테마·타이포그래피·간격·면 위계·레이아웃·화면 패턴·컴포넌트·UI 플레이북·용어집 | `react.md`, `angular.md` |
| `frontend-engineering` | 프론트엔드 구조·상태·데이터 흐름·라우팅·렌더링·코드 스타일·플레이북·용어집 | `react-tanstack.md`, `angular.md` |
| `backend-engineering` | 백엔드 패키지 구조·실행 흐름·API·오류 처리·데이터 접근·코드 스타일·플레이북·용어집 | `springboot.md` |

## 스킬 폴더 구조와 실행 흐름

각 스킬은 `SKILL.md`(얇은 라우터)와 같은 레벨에 `playbooks/`와 `reference/`(도메인 용어집 `reference/glossary.md` 포함)를 평탄하게 둡니다.

1. **`fullstack` (풀스택 진입점)**: 먼저 저장소 루트 `AGENTS.md`와 관련 `docs/` 문서를 확인하고, 모노레포·풀스택 기능 플레이북 또는 도메인 스킬 라우터(`frontend-engineering`, `frontend-uiux`, `backend-engineering`)로 분기합니다.
2. **도메인 `SKILL.md` (얇은 라우터)**: 사용자 요청을 `playbooks/` 중 하나로 분류하며, 해당 플레이북이 없으면 `reference/`에서 필요한 문서만 직접 읽습니다.
3. **`playbooks/` (작업 조합)**: 여러 `reference/` 기준을 순서대로 조합해 작업을 진행하고 체크리스트로 검증합니다.
4. **`reference/` (규칙·명세·용어집)**: 공통 기준(`index.md`)을 먼저 읽고, 프로젝트 스택에 해당하는 구현 파일만 함께 읽습니다. 용어 경계가 헷갈릴 때는 `reference/glossary.md`를 참고합니다.

## 우선순위와 품질 점수(`myScore`)

- 프로젝트의 `AGENTS.md`와 `docs/`에 별도 프로젝트 규칙이 있으면 그 규칙이 우선합니다.
- 문서 상단 frontmatter에 작성자 품질 점수(`myScore`, `1~5`)가 적혀 있으면 아래 강도로 적용합니다(생략 시 기본 권장 기준).
  - `4~5`: 기본 기준 — 예외가 없으면 그대로 따릅니다.
  - `2~3`: 참고 기준 — 현재 작업 맥락에 맞게 유연하게 판단·확인합니다.
  - `1`: 적용 보류 — 방향을 재검토 중인 기준이므로 참고만 하되 그대로 따르지 않습니다.

지침 오류나 개선 제안은 함께 제공되는 `common` 플러그인의 `/common:feedback` 스킬로 남길 수 있습니다.
