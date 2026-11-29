---
title: Button (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```html
<button gbButton type="submit" [loading]="submitting()">
  @if (submitting()) {
    <gb-spinner />
    <span>저장 중...</span>
  } @else {
    <span>저장</span>
  }
</button>

<a gbButton variant="outline" size="sm" routerLink="/settings">설정</a>
```

- `[loading]="true"`일 때 `<button>`에는 `disabled`·`aria-busy`·`data-loading`이 함께 적용되고, `<a>`는 클릭과 탐색이 차단됩니다.
