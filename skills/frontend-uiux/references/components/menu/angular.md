---
title: Menu (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```ts
import { Menu, MenuItem, MenuTrigger } from "@angular/aria/menu";
import { Component } from "@angular/core";
import {
  GbButtonDirective,
  GbMenuDirective,
  GbMenuItemDirective,
  GbMenuLabelDirective,
  GbMenuSeparatorDirective,
} from "@goraebap/ui-angular";

@Component({
  imports: [
    Menu,
    MenuItem,
    MenuTrigger,
    GbButtonDirective,
    GbMenuDirective,
    GbMenuItemDirective,
    GbMenuLabelDirective,
    GbMenuSeparatorDirective,
  ],
  template: `
    <div class="relative inline-block">
      <button gbButton variant="outline" type="button" ngMenuTrigger [menu]="menu">
        작업 메뉴
      </button>
      <div ngMenu gbMenu #menu="ngMenu" side="bottom" align="start">
        <div gbMenuLabel>항목 작업</div>
        <button ngMenuItem gbMenuItem value="duplicate" type="button">복제</button>
        <div gbMenuSeparator></div>
        <button ngMenuItem gbMenuItem value="delete" variant="destructive" type="button">
          삭제
        </button>
      </div>
    </div>
  `,
})
export class ActionMenuComponent {}
```
