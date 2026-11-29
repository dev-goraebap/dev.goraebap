import {
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
} from "@angular/core";
import { cn } from "@goraebap/design-system/cn";
import {
  buttonSpinnerVariants,
  buttonVariants,
  type ButtonRecipeProps,
} from "@goraebap/design-system/recipes/button";

// 버튼 레시피를 button·a 요소에 입힌다. 처리 중이거나 비활성이면 클릭·제출을 막고 aria-busy·aria-disabled로 알린다.
@Directive({
  selector: "button[gbButton], a[gbButton]",
  host: {
    "data-slot": "button",
    "[class]": "classes()",
    "[attr.disabled]": "isButton && isDisabled() ? '' : null",
    "[attr.data-loading]": "loading() ? '' : null",
    "[attr.aria-busy]": "loading() || null",
    "[attr.aria-disabled]": "isDisabled() || null",
  },
})
export class GbButtonDirective {
  readonly variant = input<ButtonRecipeProps["variant"]>("default");
  readonly size = input<ButtonRecipeProps["size"]>("default");
  readonly shape = input<ButtonRecipeProps["shape"]>("default");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly class = input<string>("");
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly isButton = this.element.tagName === "BUTTON";
  protected readonly isDisabled = computed(() => this.disabled() || this.loading());
  protected readonly classes = computed(() =>
    cn(
      buttonVariants({ variant: this.variant(), size: this.size(), shape: this.shape() }),
      this.class(),
    ),
  );

  constructor() {
    const blockWhenInactive = (event: Event) => {
      if (!this.isDisabled()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    this.element.addEventListener("click", blockWhenInactive, { capture: true });
    inject(DestroyRef).onDestroy(() => {
      this.element.removeEventListener("click", blockWhenInactive, { capture: true });
    });
  }
}

// 버튼 안에 두는 처리 중 표시
@Component({
  selector: "gb-spinner",
  template: `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" [attr.class]="classes">
    <path d="M12 3a9 9 0 1 0 9 9" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
  </svg>`,
  host: { class: "contents" },
})
export class GbSpinnerComponent {
  protected readonly classes = cn(buttonSpinnerVariants(), "size-4");
}

export { buttonVariants };
