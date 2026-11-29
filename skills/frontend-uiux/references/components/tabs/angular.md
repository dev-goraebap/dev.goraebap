---
title: Tabs (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```ts
import { Component, signal } from "@angular/core";
import { tabsListVariants, tabsTriggerVariants } from "@goraebap/design-system/recipes/tabs";

@Component({
  template: `
    <div class="space-y-3">
      <div role="tablist" aria-label="스택 선택" [class]="listClass">
        @for (tab of tabs; track tab.id) {
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="active() === tab.id"
            [attr.data-active]="active() === tab.id ? '' : null"
            [class]="triggerClass"
            (click)="active.set(tab.id)"
          >
            {{ tab.label }}
          </button>
        }
      </div>

      <div role="tabpanel" class="text-sm">
        @if (active() === 'angular') {
          <p>Angular Standalone · Signals 기준입니다.</p>
        } @else {
          <p>React · TanStack 기준입니다.</p>
        }
      </div>
    </div>
  `,
})
export class StackTabsComponent {
  protected readonly tabs = [
    { id: "angular", label: "Angular" },
    { id: "react", label: "React" },
  ];
  protected readonly active = signal("angular");
  protected readonly listClass = tabsListVariants();
  protected readonly triggerClass = tabsTriggerVariants();
}
```
