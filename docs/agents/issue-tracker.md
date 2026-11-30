# 이슈 트래커: Gitea

이 저장소의 이슈와 PR은 자체 호스팅 Gitea([goraebap.xyz/studio/dev.goraebap](https://goraebap.xyz/studio/dev.goraebap))에서 관리합니다. 모든 이슈·PR 작업은 저장소에 포함된 [scripts/gitea.mjs](../../scripts/gitea.mjs)로 수행합니다(토큰은 `GITEA_TOKEN` 환경변수 또는 `~/.gitea-token` 자동 탐색).

## 사용법

- **이슈 만들기**: `node scripts/gitea.mjs issue create --title "..." --body "..." --label "inbox:bug"` (긴 본문은 `--body-file <경로>`)
- **이슈 읽기**: `node scripts/gitea.mjs issue view <번호>` (`--json` 지원)
- **이슈 목록**: `node scripts/gitea.mjs issue list --state open --label "inbox:audit" --json`
- **댓글 달기**: `node scripts/gitea.mjs issue comment <번호> --body "..."`
- **라벨 붙이기 · 닫기**: `node scripts/gitea.mjs issue edit <번호> --add-label "..." --close --comment "..."`
- **PR 목록 · 생성**: `node scripts/gitea.mjs pr list` / `node scripts/gitea.mjs pr create --title "..." --head <브랜치> --base main --draft`

## 신뢰 작성자 가드레일 (자동화 스케줄)

공개 저장소이므로 홈서버 Paseo 자동화 스케줄은 **소유자(`goraebap`)가 작성한 `inbox:*` 이슈만** 자동 처리합니다.

## PR을 triage 대상으로 보기

**PR을 요청 창구로 봄: no.** _(외부 PR을 기능 요청으로 다루려면 `yes`로 바꿉니다.)_

## 스킬이 "이슈 트래커에 올리라"고 할 때

`node scripts/gitea.mjs issue create`로 Gitea 이슈를 만듭니다.

## 스킬이 "관련 티켓을 가져오라"고 할 때

`node scripts/gitea.mjs issue view <번호>`로 읽습니다.
