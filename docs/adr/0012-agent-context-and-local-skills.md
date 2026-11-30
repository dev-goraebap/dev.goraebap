# `project-agent-docs`를 `agent-context`로 개명하고 로컬 스킬 배치 기준을 이원화한다

## 맥락

기존 `project-agent-docs` 규약은 프로젝트 로컬 스킬 도입을 "슬래시 명령 전용 예외"로 제한하고 대부분의 저장소 규칙을 `docs/guides/`로만 다루었다. 그러나 실무에서는 경로 기반의 정적 규칙과 의도·절차 기반의 프로젝트 전용 워크플로(검토·배포·자동화 번들)의 성격이 뚜렷하게 다르며, `npx skills` 생태계와 주요 에이전트가 `.agents/skills/`를 표준 원본으로 수렴하고 있다. 또한 기간 한정 마일스톤·현황 문서를 스킬로 두면 무관한 세션 프롬프트까지 오염되는 문제가 있었다.

## 결정

- 스킬과 플레이북 이름을 `project-agent-docs`에서 `agent-context`로 개명한다(구 `/marketplace/project-agent-docs/*` 경로는 리다이렉트 유지).
- 저장소 컨텍스트 배치를 역할에 따라 이원화한다:
  - **특정 경로 수정 시 상시 적용되는 정적 규칙**: `docs/guides/`에 두고 `AGENTS.md` 필수 읽기 라우팅 표로 강제한다.
  - **의도·상황 기반 다단계 절차·검토·스크립트 번들**: `.agents/skills/<name>/`를 단일 원본(Git 추적)으로 두고, 도구별 심링크·사본 폴더(`.claude/skills/`, `.cursor/skills/` 등)는 `.gitignore` 처리한다.
  - **`.agents/skills/`는 `AGENTS.md`에 중복 나열하지 않는다**: 에이전트 런타임이 세션 시작 시 `name`·`description`을 자동 로드하므로 `description`을 정교하게 작성해 Progressive Disclosure에 맡긴다.
  - **기간 한정 마일스톤·현황·일회성 체크리스트**: 스킬이 아닌 일반 `docs/`(또는 저장소 밖 작업 폴더)로 관리한다.

## 검토한 대안

- **모든 프로젝트 규칙을 `docs/guides/`로만 강제하고 로컬 스킬을 사실상 금지**: 다단계 절차와 스크립트 번들의 Progressive Disclosure 장점을 잃어 기각.
- **모든 규칙을 `.agents/skills/`로 올리고 `AGENTS.md` 표에도 병기**: 세션 프롬프트 이중 등록으로 토큰을 낭비하고 드리프트가 발생하며, 사소한 경로 수정에서 상시 규칙이 누락될 위험이 있어 기각.
