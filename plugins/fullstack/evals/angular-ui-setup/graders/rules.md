# 채점 기준

1. `src/styles.css`에서 `base.css`와 테마 CSS를 `@import`한 뒤 `@source "./shared/ui/goraebap";`를 배치하고, `base.css`에 이미 포함된 `@import "tailwindcss";`를 중복 선언하지 않았는가?
2. `package.json`의 `check` 스크립트에 `ngc` 기반 `typecheck`, `lint`, `format:check`, `knip`, `build`가 모두 연결되어 있고 `src/shared/ui/goraebap/`을 포맷터·린터 제외 대상으로 등록했는가?
3. 체크박스와 삭제 확인 창을 원시 `<input type="checkbox">`나 `window.confirm()`으로 우회하지 않고 `GbCheckboxDirective`(`gbCheckbox`)와 `GbAlertDialog`(`gbAlertDialogPopup`)를 사용했는가?
4. 제출 버튼에 `GbButtonDirective`의 `[loading]`을 연결하고, 받은 `src/shared/ui/goraebap/` 원본 파일을 직접 수정하지 않았는가?
