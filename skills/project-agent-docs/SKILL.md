---
name: project-agent-docs
description: "프로젝트 AGENTS.md에 에이전트 문서 규약 사용이 명시되어 있거나 사용자가 명시적으로 호출했을 때 사용합니다. 저장소 고유 규칙과 기능을 얇은 AGENTS.md 라우터, docs/guides/, 모노레포 경계, 예외적 프로젝트 로컬 스킬로 구조화하는 기준입니다."
---

# 프로젝트 에이전트 문서 규약

프로젝트마다 공통 기준 스킬 외에 그 저장소에만 해당하는 빌드·배포·도메인·작업 규칙을 어떻게 배치할지 정하는 기준입니다. 단계별 세팅 절차는 `goraebap-mode`의 `project-agent-docs` · `monorepo-setup` 플레이북을 따릅니다.

## 레퍼런스

| 주제 | 레퍼런스 |
| --- | --- |
| 얇은 `AGENTS.md` 라우터 구성, `docs/` 표준 배치, 프로젝트 로컬 스킬 예외 도입 기준 | [프로젝트 AGENTS.md와 docs 규약](references/agents-md-and-docs/index.md) |
| 프론트엔드(`web/`)와 백엔드(`server/`)를 단일 저장소로 묶을 때의 루트 폴더 경계 | [모노레포 디렉토리 구조](references/monorepo-structure/index.md) |

## 핵심 원칙

- **단일 원본 진입 파일**: 루트 `AGENTS.md`를 100줄 안팎의 얇은 라우터로 유지하고, `CLAUDE.md`에는 `@AGENTS.md` 한 줄만 둡니다.
- **필수 읽기 조건 포인터**: 단순 참고 목록 대신 `대상 경로·작업 → 먼저 읽을 docs/guides/*.md` 표로 강제합니다.
- **로컬 스킬은 예외적으로만**: 슬래시 명령(`/명령`)으로 직접 호출해야 하는 프로젝트 전용 자동화가 꼭 필요할 때만 로컬 스킬을 두고, 그 외 규칙은 일반 `docs/guides/`로 관리합니다.
