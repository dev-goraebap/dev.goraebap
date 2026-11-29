# 루트 `skills/` 단일 원본, `kit` 단일 플러그인, 3계층 단방향 스킬 구조로 전환한다

## 맥락

플러그인을 `workflow`, `fullstack`, `common`, `market-dev` 4개로 분리해 운영해 보니, 플레이북이 여러 스킬과 플러그인을 가로지르며 조합될 때마다 플러그인 경계 때문에 로컬 상대 링크가 깨지고, 호출 정책(`explicit` vs `conditional`)이 플러그인 단위에 묶여 스킬 배치가 경직되었다. 또한 마켓플레이스 사용자 입장에서는 플러그인 묶음보다 개별 스킬(`goraebap-mode`, `lean-sdlc`, `frontend-uiux` 등)을 바로 탐색하고 `npx skills`로 선택 설치하거나 단일 플러그인으로 한 번에 설치하는 편이 훨씬 직관적이다.

## 결정

1. **루트 `skills/` 단일 원본과 단일 공개 플러그인 `kit@dev-goraebap`**:
   - 기존 `plugins/*` 폴더를 없애고 모든 스킬을 저장소 루트 `skills/<name>/SKILL.md`에 평탄하게 배치한다. `evals/`와 대표 로고(`assets/logo.svg`)도 루트로 올린다.
   - `.claude-plugin/marketplace.json`과 `.agents/plugins/marketplace.json`은 루트(`source: "./"`)를 단일 공개 플러그인 `kit`으로 노출한다(향후 이름 변경 시 `market.json`의 `plugin.name` 수정 + `sync-manifests.mjs`로 일괄 반영).
   - 호출 정책(`conditional` vs `explicit`)은 플러그인 단위가 아니라 스킬 단위로 관리한다.
2. **비공개 로컬 스킬(`skill-hotfix`)의 동일 `skills/` 배치 및 4중 차단**:
   - 별도 `tools/` 폴더를 만들지 않고 `skills/skill-hotfix/`에 함께 두되, ① `SKILL.md` frontmatter의 `metadata: { internal: true }` (`npx skills` 공식 숨김), ② `.claude-plugin/plugin.json`의 `skills` 명시 배열에서 제외, ③ `disable-model-invocation: true` + `agents/openai.yaml`, ④ 블로그 마켓플레이스 숨김 처리로 외부 노출을 차단한다. 로컬 `sync-local.mjs`만 본인 PC에 동기화한다.
3. **3계층 단방향 스킬 구조 (정적 린터 강제)**:
   - **최상위 (`skills/goraebap-mode/playbooks/*`)**: 모든 작업 절차(How-to)와 조합 플레이북을 중앙 집중한다.
   - **중간 (`skills/<skill>/references/*`)**: Agent Skills 표준 복수형 `references/`에 도메인 기준만 둔다. `playbooks/` 역참조를 금지한다.
   - **최하위 (`skills/<skill>/glossary/index.md`)**: 도메인 용어 계약을 별도 `glossary/` 폴더로 분리하고, 어떠한 상위·타 스킬 문서도 참조하지 않는 순수 최하위 레이어로 `scripts/market/lint.mjs`에서 강제한다.
4. **스킬 중심 마켓플레이스 (`/marketplace`)**:
   - 헤더 메뉴명(`/marketplace`)은 유지하되 첫 화면을 단일 플러그인 통설치 + 개별 공개 스킬 카드 카탈로그(카테고리 필터 · 개별 `npx skills` 복사)로 전환하고, 스킬북 URL을 `/marketplace/<skill>/...`로 단순화한다. 기존 멀티 플러그인 경로는 `__root.tsx`에서 자동 리다이렉트한다.

이 결정은 **ADR 0009**(플러그인 폴더별 분리)와 **ADR 0010**(멀티 플러그인 분리)을 단일 플러그인·루트 `skills/`·3계층 단방향 구조로 발전·대체한다.

## 검토한 대안

- **`plugins/<name>/skills/` 2중 중첩 유지**: 공개 플러그인이 1개뿐인데 폴더가 불필요하게 깊고 GitHub 루트에서 `skills/`가 가려져 `npx skills` 1순위 표준 레이아웃과 멀어지므로 기각.
- **비공개 로컬 스킬을 `tools/local-skills/`로 분리**: 스킬 원본이 두 폴더로 쪼개져 관리 일관성이 떨어지므로 `metadata.internal: true` + Claude `skills` 명시 배열 조합을 채택.
- **용어집을 `references/glossary.md`에 유지**: 레퍼런스와 용어집 사이의 참조 방향이 모호해지므로 `glossary/`를 최하위 레이어로 물리 분리해 린터로 단방향을 강제.
