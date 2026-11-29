---
title: Combobox (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```ts
import { Component, computed, signal } from "@angular/core";
import {
  comboboxInputVariants,
  comboboxItemVariants,
  comboboxPopupVariants,
} from "@goraebap/design-system/recipes/combobox";

@Component({
  template: `
    <div class="relative w-64">
      <input
        type="text"
        role="combobox"
        aria-autocomplete="list"
        [attr.aria-expanded]="open()"
        [class]="inputClass"
        [value]="query()"
        placeholder="프레임워크 검색"
        (focus)="open.set(true)"
        (input)="query.set($any($event.target).value); open.set(true)"
      />
      @if (open()) {
        <ul role="listbox" [class]="popupClass + ' absolute mt-1 w-full'">
          @for (item of filtered(); track item; let i = $index) {
            <li
              role="option"
              [attr.aria-selected]="selected() === item"
              [attr.data-selected]="selected() === item ? '' : null"
              [attr.data-highlighted]="activeIndex() === i ? '' : null"
              [class]="itemClass"
              (click)="choose(item)"
            >
              <span>{{ item }}</span>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class FrameworkComboboxComponent {
  private readonly items = ["React", "Angular", "Spring Boot"];
  protected readonly query = signal("");
  protected readonly selected = signal<string | null>(null);
  protected readonly open = signal(false);
  protected readonly activeIndex = signal(0);
  protected readonly filtered = computed(() =>
    this.items.filter((v) => v.toLowerCase().includes(this.query().toLowerCase())),
  );
  protected readonly inputClass = comboboxInputVariants();
  protected readonly popupClass = comboboxPopupVariants();
  protected readonly itemClass = comboboxItemVariants();

  protected choose(item: string) {
    this.selected.set(item);
    this.query.set(item);
    this.open.set(false);
  }
}
```
