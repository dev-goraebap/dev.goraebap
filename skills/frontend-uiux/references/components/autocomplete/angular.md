---
title: Autocomplete (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```ts
import { Component, computed, signal } from "@angular/core";
import {
  autocompleteInputVariants,
  autocompleteItemVariants,
  autocompletePopupVariants,
} from "@goraebap/design-system/recipes/autocomplete";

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
        (focus)="open.set(true)"
        (input)="query.set($any($event.target).value); open.set(true)"
      />
      @if (open() && filtered().length > 0) {
        <ul role="listbox" [class]="popupClass + ' absolute mt-1 w-full'">
          @for (item of filtered(); track item; let i = $index) {
            <li
              role="option"
              [attr.data-highlighted]="activeIndex() === i ? '' : null"
              [class]="itemClass"
              (click)="select(item)"
            >
              {{ item }}
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class AutocompleteExampleComponent {
  private readonly options = ["React", "Angular", "Spring Boot"];
  protected readonly query = signal("");
  protected readonly open = signal(false);
  protected readonly activeIndex = signal(0);
  protected readonly filtered = computed(() =>
    this.options.filter((v) => v.toLowerCase().includes(this.query().toLowerCase())),
  );
  protected readonly inputClass = autocompleteInputVariants();
  protected readonly popupClass = autocompletePopupVariants();
  protected readonly itemClass = autocompleteItemVariants();

  protected select(item: string) {
    this.query.set(item);
    this.open.set(false);
  }
}
```
