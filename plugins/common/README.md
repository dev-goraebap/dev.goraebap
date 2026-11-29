# Common 플러그인

데브 고래밥 마켓플레이스의 모든 플러그인과 함께 사용하는 공통 유틸리티 플러그인입니다. 현재 프로젝트의 작업 흐름을 끊지 않고 지침 오류·빈틈·개선 신호를 외부 저장소 이슈로 전달하거나, 로컬 프로젝트에서 검증된 규칙을 범용 기준으로 수확(`harvest`)할 수 있습니다.

## 포함 스킬 (명시 호출 전용)

| 스킬 | 역할 |
| --- | --- |
| `feedback` | 작업 중 마찰·지침 오류·개선안을 익명화해 `dev.goraebap` 이슈로 제보하거나(`gh` 또는 GitHub Prefill URL 폴백), 프로젝트 `AGENTS.md`·`docs/`의 범용 규칙 후보를 수확합니다. |

## 사용 방법

Claude Code, Codex, Antigravity에서 `dev-goraebap` 마켓플레이스를 추가한 뒤 `common` 플러그인을 설치합니다. 필요할 때 `/common:feedback`을 명시 호출해 사용합니다.
