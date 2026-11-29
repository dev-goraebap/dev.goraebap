---
title: Switch (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```ts
import { Component, signal } from "@angular/core";
import {
  switchThumbVariants,
  switchTrackVariants,
} from "@goraebap/design-system/recipes/switch";

@Component({
  template: `
    <button
      type="button"
      role="switch"
      aria-label="자동 저장"
      [attr.aria-checked]="enabled()"
      [attr.data-checked]="enabled() ? '' : null"
      [class]="trackClass"
      (click)="enabled.set(!enabled())"
    >
      <span
        [attr.data-checked]="enabled() ? '' : null"
        [class]="thumbClass"
      ></span>
    </button>
  `,
})
export class AutoSaveSwitchComponent {
  protected readonly enabled = signal(false);
  protected readonly trackClass = switchTrackVariants();
  protected readonly thumbClass = switchThumbVariants();
}
```
