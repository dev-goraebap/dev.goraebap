---
title: Popover (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```ts
import { CdkConnectedOverlay, CdkOverlayOrigin } from "@angular/cdk/overlay";
import { Component, signal } from "@angular/core";
import { popoverPopupVariants } from "@goraebap/design-system/recipes/popover";
import { GbButtonDirective } from "@goraebap/ui-angular";

@Component({
  imports: [CdkOverlayOrigin, CdkConnectedOverlay, GbButtonDirective],
  template: `
    <button
      gbButton
      variant="outline"
      type="button"
      cdkOverlayOrigin
      #trigger="cdkOverlayOrigin"
      [attr.aria-expanded]="open()"
      (click)="open.set(!open())"
    >
      필터 옵션
    </button>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="trigger"
      [cdkConnectedOverlayOpen]="open()"
      (overlayOutsideClick)="open.set(false)"
      (detach)="open.set(false)"
    >
      <div role="dialog" [class]="popupClass">
        <p class="text-sm font-medium">필터 조건</p>
        <p class="text-muted-foreground text-xs">상태와 정렬 기준을 고릅니다.</p>
      </div>
    </ng-template>
  `,
})
export class FilterPopoverComponent {
  protected readonly open = signal(false);
  protected readonly popupClass = popoverPopupVariants();
}
```

## responsive

```ts
import { BreakpointObserver } from "@angular/cdk/layout";
import { toSignal } from "@angular/core/rxjs-interop";
import { map } from "rxjs";
import { GbDialog } from "@goraebap/ui-angular";

// 64rem 미만 휴대폰 환경에서는 팝오버 대신 바텀시트 패널로 엽니다.
const isMobile = toSignal(
  this.breakpoints.observe("(max-width: 63.99rem)").pipe(map((r) => r.matches)),
  { initialValue: false },
);

if (isMobile()) {
  this.dialog.open(FilterSheetComponent, {
    panelClass: ["fixed", "inset-x-0", "bottom-0", "w-full"],
  });
} else {
  this.open.set(!this.open());
}
```
