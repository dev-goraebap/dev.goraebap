---
title: Slider (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```ts
import { Component, signal } from "@angular/core";
import { sliderNativeVariants } from "@goraebap/design-system/recipes/slider";

@Component({
  template: `
    <div class="w-64 space-y-2">
      <input
        type="range"
        min="0"
        max="100"
        aria-label="볼륨"
        [value]="value()"
        [style.--slider-value]="value() + '%'"
        [class]="sliderClass"
        (input)="value.set(+$any($event.target).value)"
      />
    </div>
  `,
})
export class VolumeSliderComponent {
  protected readonly value = signal(60);
  protected readonly sliderClass = sliderNativeVariants({ shape: "pill" });
}
```
