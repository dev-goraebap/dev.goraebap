# Fullstack 플러그인

웹 앱 풀스택 개발 기준을 전역 오케스트레이터(`goraebap-mode`)와 `<도메인>-<영역>` 스킬 3개로 묶은 플러그인입니다. 원본 문서는 [dev.goraebap.xyz](https://dev.goraebap.xyz)의 `web/apps/blog/content/`에서 관리하며, 빌드 시 Claude Code·Codex·Antigravity용 패키지를 함께 생성합니다.

## 포함 스킬 (명시 호출 전용)

모든 스킬은 일반 프로젝트에서 의도치 않게 개입하지 않도록 명시 호출 전용으로 설정되어 있습니다. 필요할 때 스킬 이름을 지정해 호출합니다.

| 스킬 | 역할 | 주요 스택 파일 |
| --- | --- | --- |
| `goraebap-mode` | 전역 오케스트레이터 — 프로젝트 `AGENTS.md`·`docs/` 확인, 전역 플레이북(모노레포·풀스택 기능·에이전트 문서) 실행, 도메인 스킬 조합 | 공통 (하위 스킬로 위임) |
| `frontend-uiux` | 테마·타이포그래피·간격·면 위계·레이아웃·화면 패턴·컴포넌트·UI 플레이북 | `react.md`, `angular.md` |
| `frontend-engineering` | 프론트엔드 구조·상태·데이터 흐름·라우팅·렌더링·코드 스타일·플레이북·아티클 | `react-tanstack.md`, `angular.md` |
| `backend-engineering` | 백엔드 패키지 구조·실행 흐름·API·오류 처리·데이터 접근·코드 스타일·플레이북·아티클 | `springboot.md` |
| `feedback` | 작업 흐름을 끊지 않고 지침 오류·빈틈·디자인 불만을 `dev.goraebap` 이슈로 투척하거나, 프로젝트 `AGENTS.md`·`docs/`의 범용 규칙을 수확(`harvest`) | 플러그인 전용 |

## 스킬 폴더 구조와 실행 흐름

각 스킬은 `SKILL.md`와 같은 레벨에 Diátaxis 3분면(`playbooks/`, `articles/`, `reference/`)을 평탄하게 둡니다.

1. **`goraebap-mode` (전역 오케스트레이터)**: 먼저 저장소 루트 `AGENTS.md`와 관련 `docs/` 문서를 확인하고, 전역 플레이북 또는 도메인 스킬 라우터(`frontend-engineering`, `frontend-uiux`, `backend-engineering`)로 분기합니다.
2. **도메인 `SKILL.md` (얇은 라우터)**: 사용자 요청을 `playbooks/` 중 하나로 분류하며, 해당 플레이북이 없으면 `reference/`에서 필요한 문서만 직접 읽습니다.
3. **`playbooks/` (작업 조합)**: 여러 `reference/` 기준을 순서대로 조합해 작업을 진행하고 체크리스트로 검증합니다.
4. **`reference/` (규칙·명세)**: 공통 기준(`index.md`)을 먼저 읽고, 프로젝트 스택에 해당하는 구현 파일만 함께 읽습니다.
5. **`articles/` (설계 판단 참고)**: 기본 구현에서는 열지 않고, 경계 판단이나 트레이드오프가 애매할 때만 참고합니다.

## 우선순위와 품질 점수(`myScore`)

- 프로젝트의 `AGENTS.md`와 `docs/`에 별도 프로젝트 규칙이 있으면 그 규칙이 우선합니다.
- 문서 상단에 작성자 품질 점수(`myScore`, `1~5`)가 적혀 있으면 아래 강도로 적용합니다(생략 시 기본 권장 기준).
  - `4~5`: 기본 기준 — 예외가 없으면 그대로 따릅니다.
  - `2~3`: 참고 기준 — 현재 작업 맥락에 맞게 유연하게 판단·확인합니다.
  - `1`: 적용 보류 — 방향을 재검토 중인 기준이므로 참고만 하되 그대로 따르지 않습니다.
