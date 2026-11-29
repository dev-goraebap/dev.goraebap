# Market Dev 플러그인

스킬 마켓플레이스 관리자를 위한 로컬 개발·핫픽스 유틸리티 플러그인입니다. 다른 제품 저장소에서 작업하다가 플러그인 지침이나 디자인 시스템 레시피의 문제를 발견했을 때, 현재 세션을 끊지 않고 로컬 마켓 저장소의 독립 `git worktree`에서 안전하게 수정·린트·로컬 동기화까지 마칠 수 있습니다.

## 사전 준비 (로컬 전용 설정)

`~/.config/goraebap-market/sources.json`에 로컬 마켓 저장소 경로를 등록해 두면 기밀이나 절대 경로를 스킬 파일에 남기지 않고 어느 프로젝트에서나 역제어할 수 있습니다.

```json
{
  "registries": [
    {
      "name": "dev-goraebap",
      "repo": "dev-goraebap/dev.goraebap",
      "localPath": "/path/to/dev.goraebap",
      "visibility": "public"
    }
  ]
}
```

## 포함 스킬 (명시 호출 전용)

| 스킬 | 역할 |
| --- | --- |
| `skill-hotfix` | 로컬 마켓 저장소에 임시 `git worktree`를 만들고 스킬·레시피를 수정한 뒤 기밀 린트(`lint.mjs`)와 매니페스트 동기화(`sync-manifests.mjs`), 로컬 에이전트 반영(`sync-local.mjs --local`)을 수행합니다. |
