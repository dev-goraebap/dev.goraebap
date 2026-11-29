# 플러그인 · 스킬 작성과 마켓 엔진 (`plugins/`, `scripts/market/`)

## 단일 원본 (`plugins/<plugin>/skills/<skill>/`)

모든 스킬의 유일한 원본은 `plugins/<plugin>/skills/<skill>/`입니다([ADR 0009](../adr/0009-plugin-first-zero-build-marketplace.md)). 별도 `dist/` 복사본 없이 이 폴더 자체가 Claude Code·Codex·Antigravity 3종 에이전트와 블로그 스킬북(`/marketplace`)의 원본으로 동작합니다.

| 플러그인 | 티어 | 포함 스킬 |
| --- | --- | --- |
| `fullstack` | `core` | `goraebap-mode`, `frontend-engineering`, `frontend-uiux`, `backend-engineering` |
| `common` | `core` | `feedback` (외부 사용자 피드백 투척 · 규칙 수확) |
| `market-dev` | `experimental` | `skill-hotfix` (로컬 `sources.json` 기반 worktree 핫픽스) |

## 작성 규칙

- **유니버설 매니페스트**: 각 플러그인은 Antigravity 허용 필드만 담은 `plugin.json`과 `README.md`를 둡니다. `.claude-plugin/plugin.json`, `.codex-plugin/plugin.json`, `skills/*/agents/openai.yaml`, 루트 마켓플레이스 파일은 `node scripts/market/sync-manifests.mjs`가 자동 생성합니다.
- **명시 호출 잠금**: 기본 정책이 `explicit`인 플러그인의 모든 `SKILL.md`는 frontmatter에 `disable-model-invocation: true`와 `description` 앞 문구(`사용자가 명시적으로 호출했을 때만 사용합니다. `)를 포함합니다.
- **순수 마크다운 원칙**: `plugins/` 안에는 MDX 컴포넌트(`<Slot>`, `<Fill>`, `<Demo>`, `<Story>`, `<Diagram>`)와 블로그 전용 썸네일 메타데이터를 두지 않습니다. 공통 문서(`index.md`)와 스택 파일(`<stack>.md`)을 같은 폴더에 나란히 둡니다.
- **용어집과 아티클 경계**: 도메인 용어 계약(`reference/glossary.md`)은 각 도메인 스킬에 두고 블로그 `/glossary`가 직접 읽습니다. 사람용 설계 회고 에세이는 `web/apps/blog/content/blog/`에 둡니다.
- **기밀 금지**: 특정 회사·제품의 업무 데이터·사내 주소·로컬 절대 경로는 넣지 않습니다. 공개 오픈소스 예시는 40자리 고정 커밋 주소를 사용합니다.

## 동기화 · 린트 · Eval

| 작업 | 명령 |
| --- | --- |
| 매니페스트·루트 마켓플레이스 동기화 | `node scripts/market/sync-manifests.mjs` |
| 정적 린트 · 순수성 · 링크 · `claude plugin validate` | `node scripts/market/lint.mjs` |
| 고정 커밋 GitHub 링크 온라인 검사 | `node scripts/market/check-links.mjs` |
| 로컬 3종 에이전트 동기화 (`sources.json` 지원) | `node scripts/market/sync-local.mjs` (`--local`로 로컬 트리 즉시 반영) |
| With/Without Ablation Eval | `claude plugin eval ./plugins/fullstack` |

## 결정 기록

되돌리기 어려운 결정은 `docs/adr/`에 ADR로 남깁니다. 형식은 `docs/agents/domain.md`를 따릅니다.
