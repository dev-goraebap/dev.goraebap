---
title: Avatar (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```ts
import { Component } from "@angular/core";
import { GbAvatarComponent } from "@goraebap/ui-angular";

@Component({
  imports: [GbAvatarComponent],
  template: `
    <gb-avatar src="/avatars/whale.png" name="고래밥" size="default" />
    <gb-avatar name="고래밥" size="lg" shape="pill" />
  `,
})
export class ProfileHeaderComponent {}
```
