---
title: Dialog (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```ts
import { Component, inject } from "@angular/core";
import {
  GbButtonDirective,
  GbDialog,
  GbDialogCloseDirective,
  GbDialogPopupDirective,
} from "@goraebap/ui-angular";

@Component({
  imports: [GbDialogPopupDirective, GbDialogCloseDirective],
  template: `
    <div gbDialogPopup>
      <button gbDialogClose></button>
      <h2>항목 편집</h2>
      <p>변경 내용을 입력한 뒤 저장합니다.</p>
    </div>
  `,
})
class EditDialogComponent {}

@Component({
  imports: [GbButtonDirective],
  template: `<button gbButton type="button" (click)="open()">대화상자 열기</button>`,
})
export class ExampleComponent {
  private readonly dialog = inject(GbDialog);

  protected open() {
    this.dialog.open(EditDialogComponent);
  }
}
```

## responsive

```ts
import { BreakpointObserver } from "@angular/cdk/layout";
import { toSignal } from "@angular/core/rxjs-interop";
import { map } from "rxjs";
import { GbDialog } from "@goraebap/ui-angular";

// 64rem 미만 휴대폰 환경에서는 panelClass로 바텀시트 스타일을 적용해 엽니다.
const isMobile = toSignal(
  this.breakpoints.observe("(max-width: 63.99rem)").pipe(map((r) => r.matches)),
  { initialValue: false },
);

this.dialog.open(EditDialogComponent, {
  panelClass: isMobile() ? ["fixed", "inset-x-0", "bottom-0", "w-full"] : [],
});
```
