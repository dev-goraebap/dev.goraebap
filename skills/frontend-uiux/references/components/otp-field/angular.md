---
title: OTP Field (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```ts
import { Component, signal } from "@angular/core";
import { GbOtpFieldComponent } from "@goraebap/ui-angular";

@Component({
  imports: [GbOtpFieldComponent],
  template: `<gb-otp-field [length]="6" label="인증 코드" [(value)]="code" />`,
})
export class VerifyCodeComponent {
  protected readonly code = signal("");
}
```
