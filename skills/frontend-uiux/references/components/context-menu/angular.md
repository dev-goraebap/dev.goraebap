---
title: Context Menu (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```ts
import { CdkContextMenuTrigger, CdkMenu, CdkMenuItem } from "@angular/cdk/menu";
import { Component } from "@angular/core";
import {
  contextMenuItemVariants,
  contextMenuPopupVariants,
  contextMenuSeparatorVariants,
} from "@goraebap/design-system/recipes/context-menu";

@Component({
  imports: [CdkContextMenuTrigger, CdkMenu, CdkMenuItem],
  template: `
    <div [cdkContextMenuTriggerFor]="contextMenu" class="rounded-lg border p-6">
      우클릭 영역
    </div>

    <ng-template #contextMenu>
      <div cdkMenu [class]="popupClass">
        <button cdkMenuItem type="button" [class]="itemClass">복제</button>
        <div role="separator" [class]="separatorClass"></div>
        <button cdkMenuItem type="button" [class]="destructiveClass">삭제</button>
      </div>
    </ng-template>
  `,
})
export class ContextMenuExampleComponent {
  protected readonly popupClass = contextMenuPopupVariants();
  protected readonly itemClass = contextMenuItemVariants();
  protected readonly destructiveClass = contextMenuItemVariants({ variant: "destructive" });
  protected readonly separatorClass = contextMenuSeparatorVariants();
}
```
