---
title: Toggle Group (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```ts
import { Component, signal } from "@angular/core";
import { toggleVariants } from "@goraebap/design-system/recipes/toggle";
import { toggleGroupVariants } from "@goraebap/design-system/recipes/toggle-group";

@Component({
  template: `
    <div role="group" aria-label="보기 모드" [class]="groupClass">
      @for (mode of modes; track mode.value) {
        <button
          type="button"
          [attr.aria-pressed]="selected() === mode.value"
          [attr.data-pressed]="selected() === mode.value ? '' : null"
          [class]="itemClass"
          (click)="selected.set(mode.value)"
        >
          {{ mode.label }}
        </button>
      }
    </div>
  `,
})
export class ViewModeToggleGroupComponent {
  protected readonly modes = [
    { value: "app", label: "App" },
    { value: "docs", label: "Docs" },
  ];
  protected readonly selected = signal("app");
  protected readonly groupClass = toggleGroupVariants({ shape: "pill" });
  protected readonly itemClass = toggleVariants({ shape: "pill" });
}
```
