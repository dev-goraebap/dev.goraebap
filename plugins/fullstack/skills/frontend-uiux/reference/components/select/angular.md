---
title: Select (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```ts
import { CdkConnectedOverlay, CdkOverlayOrigin } from "@angular/cdk/overlay";
import { Component, signal } from "@angular/core";
import {
  selectItemVariants,
  selectPopupVariants,
  selectTriggerVariants,
} from "@goraebap/design-system/recipes/select";

@Component({
  imports: [CdkOverlayOrigin, CdkConnectedOverlay],
  template: `
    <button
      type="button"
      role="combobox"
      cdkOverlayOrigin
      #trigger="cdkOverlayOrigin"
      [attr.aria-expanded]="open()"
      [class]="triggerClass"
      (click)="open.set(!open())"
    >
      <span>{{ selected() ?? '테마 선택' }}</span>
    </button>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="trigger"
      [cdkConnectedOverlayOpen]="open()"
      (overlayOutsideClick)="open.set(false)"
      (detach)="open.set(false)"
    >
      <ul role="listbox" [class]="popupClass">
        @for (option of options; track option) {
          <li
            role="option"
            [attr.aria-selected]="selected() === option"
            [attr.data-selected]="selected() === option ? '' : null"
            [class]="itemClass"
            (click)="select(option)"
          >
            {{ option }}
          </li>
        }
      </ul>
    </ng-template>
  `,
})
export class ThemeSelectComponent {
  protected readonly options = ["App Theme", "Docs Theme", "System"];
  protected readonly selected = signal<string | null>("App Theme");
  protected readonly open = signal(false);
  protected readonly triggerClass = selectTriggerVariants();
  protected readonly popupClass = selectPopupVariants();
  protected readonly itemClass = selectItemVariants();

  protected select(option: string) {
    this.selected.set(option);
    this.open.set(false);
  }
}
```
