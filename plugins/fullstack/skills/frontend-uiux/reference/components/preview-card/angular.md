---
title: Preview Card (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```ts
import { CdkConnectedOverlay, CdkOverlayOrigin } from "@angular/cdk/overlay";
import { Component, signal } from "@angular/core";
import { previewCardPopupVariants } from "@goraebap/design-system/recipes/preview-card";

@Component({
  imports: [CdkOverlayOrigin, CdkConnectedOverlay],
  template: `
    <a
      href="/webapp/design-system/packages"
      cdkOverlayOrigin
      #trigger="cdkOverlayOrigin"
      class="underline underline-offset-4"
      (mouseenter)="open.set(true)"
      (mouseleave)="open.set(false)"
      (focus)="open.set(true)"
      (blur)="open.set(false)"
    >
      &#64;goraebap/design-system
    </a>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="trigger"
      [cdkConnectedOverlayOpen]="open()"
    >
      <div [class]="popupClass">
        <p class="text-sm font-semibold">&#64;goraebap/design-system</p>
        <p class="text-muted-foreground text-xs">공용 디자인 토큰과 컴포넌트 레시피 패키지</p>
      </div>
    </ng-template>
  `,
})
export class PackagePreviewCardComponent {
  protected readonly open = signal(false);
  protected readonly popupClass = previewCardPopupVariants();
}
```
