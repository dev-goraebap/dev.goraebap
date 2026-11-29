---
title: Tooltip (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```ts
import { CdkConnectedOverlay, CdkOverlayOrigin } from "@angular/cdk/overlay";
import { Component, signal } from "@angular/core";
import { tooltipPopupVariants } from "@goraebap/design-system/recipes/tooltip";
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
      aria-describedby="search-shortcut-tip"
      (mouseenter)="open.set(true)"
      (mouseleave)="open.set(false)"
      (focus)="open.set(true)"
      (blur)="open.set(false)"
    >
      도움말
    </button>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="trigger"
      [cdkConnectedOverlayOpen]="open()"
    >
      <span id="search-shortcut-tip" role="tooltip" [class]="popupClass">
        단축키: Ctrl + K
      </span>
    </ng-template>
  `,
})
export class ShortcutTooltipComponent {
  protected readonly open = signal(false);
  protected readonly popupClass = tooltipPopupVariants();
}
```
