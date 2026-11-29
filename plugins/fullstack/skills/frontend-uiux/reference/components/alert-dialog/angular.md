---
title: Alert Dialog (angular)
---

공통 규칙은 [index.md](index.md)에 있습니다.

## usage

```ts
// 확인 대화상자 컴포넌트에서 [gbAlertDialogPopup]을 쓰고, 서비스에서 GbAlertDialog.open()으로 연다.
const ref = this.alertDialog.open<boolean, undefined, ConfirmDeleteDialog>(ConfirmDeleteDialog);
```

```html
<div gbAlertDialogPopup class="space-y-4">
  <h2 class="text-base font-semibold">항목을 삭제할까요?</h2>
  <p class="text-muted-foreground text-sm">삭제 후에는 되돌릴 수 없습니다.</p>
  <div class="flex justify-end gap-2">
    <button gbButton variant="secondary" type="button" (click)="ref.close(false)">취소</button>
    <button gbButton variant="destructive" type="button" (click)="ref.close(true)">삭제</button>
  </div>
</div>
```
