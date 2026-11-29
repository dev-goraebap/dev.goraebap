---
title: Radio Group (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```ts
import { Component, signal } from "@angular/core";
import {
  radioGroupVariants,
  radioItemVariants,
} from "@goraebap/design-system/recipes/radio-group";

@Component({
  template: `
    <div role="radiogroup" aria-label="테마 선택" [class]="groupClass">
      @for (option of options; track option.value) {
        <label class="inline-flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="radio"
            name="theme"
            [value]="option.value"
            [checked]="selected() === option.value"
            [class]="itemClass"
            (change)="selected.set(option.value)"
          />
          <span>{{ option.label }}</span>
        </label>
      }
    </div>
  `,
})
export class ThemeRadioGroupComponent {
  protected readonly options = [
    { value: "app", label: "App Theme" },
    { value: "docs", label: "Docs Theme" },
  ];
  protected readonly selected = signal("app");
  protected readonly groupClass = radioGroupVariants();
  protected readonly itemClass = radioItemVariants();
}
```
