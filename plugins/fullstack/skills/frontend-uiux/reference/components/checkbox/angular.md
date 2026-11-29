---
title: Checkbox (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```html
<label class="inline-flex items-center gap-2 text-sm select-none">
  <input type="checkbox" gbCheckbox [(ngModel)]="keepSession" />
  <span>로그인 상태 유지</span>
</label>
```
