---
name: lean-sdlc
description: "프로젝트 AGENTS.md에 workflow 기준 사용이 명시되어 있거나 사용자가 명시적으로 호출했을 때 사용합니다. CLI 없이 docs/specs · docs/adr · 커밋 루프와 대화형 AGENTS.md 온보딩을 관리하는 경량 SDLC 스킬입니다."
---

# 경량 SDLC (Lean SDLC)

별도 CLI나 전용 뷰어 없이 **순수 마크다운과 Git**만으로 "지금 제품이 무엇을 보장하는지(`docs/specs/`)"와 "왜 그렇게 결정했는지(`docs/adr/`)"를 코드와 함께 유지하는 경량 개발 워크플로입니다.

## 플레이북 (작업 절차)

| 요청 유형 | 플레이북 |
| --- | --- |
| 저장소에 `docs/specs` · `docs/adr` · 워크플로 규칙을 처음 연결하거나 재설정 | [경량 SDLC 온보딩](playbooks/onboarding/index.md) |
| 제품 기능 추가·변경, 명세·설계 정리, ADR 작성, 결정 단위 커밋 마무리 | [명세 · 결정기록 · 커밋 루프](playbooks/spec-and-decision/index.md) |
| 저장소 고유 가이드를 얇은 `AGENTS.md` 라우터와 `docs/`로 구성 | [프로젝트 에이전트 문서 구성](playbooks/project-agent-docs/index.md) |

## 레퍼런스 (규칙과 형식)

필요한 기준만 골라 읽습니다.

| 주제 | 레퍼런스 |
| --- | --- |
| 무엇을 명세로 남길지, Use-Case 3.0 기반 `docs/specs/<feature>/` 구조와 작성 규칙 | [기능 명세와 설계 규약](reference/spec-and-design/index.md) |
| 언제 ADR을 쓸지, `docs/adr/NNNN-<slug>.md` 형식과 불변 원칙 | [결정기록(ADR) 규약](reference/adr/index.md) |
| 작업 중 문서 보류, 결정 단위 커밋 묶기, 승인 범위와 완료 보고 | [작업과 커밋 루프](reference/commit-loop/index.md) |
| 얇은 `AGENTS.md` 라우터 구성과 `docs/` vs 로컬 스킬 선택 기준 | [프로젝트 AGENTS.md와 docs 규약](reference/project-agent-docs/index.md) |

## 핵심 원칙 요약

- **점진적 도입**: 과거 프로젝트 전체를 소급 문서화하지 않고, 지금 추가하거나 수정하는 기능부터 기록합니다.
- **Lazy 생성**: `docs/specs/`와 `docs/adr/`에 빈 폴더나 더미 파일을 미리 만들지 않고, 첫 문서가 필요할 때 생성합니다.
- **현재 진실과 이유의 분리**: `docs/specs/`에는 지금 유효한 동작과 설계만 남기고, 바뀐 이유와 기각한 대안은 `docs/adr/`에 append-only로 남깁니다.
- **대화형 설정**: 프로젝트 `AGENTS.md`에 경로와 정책을 추가할 때는 저장소를 먼저 탐색하고, 기본 권장안을 제시해 사용자 확인을 거친 뒤 수정합니다.
