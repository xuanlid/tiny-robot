import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core'
import type { LayoutSide } from '@opentiny/tiny-robot-core/layout'
import { TR_LAYOUT_CONTEXT } from './layout-context'

@Component({
  selector: 'tr-layout-aside-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button type="button" class="tr-layout-aside-toggle" [disabled]="disabled()" (click)="toggle()">
    <ng-content>{{ label() }}</ng-content>
  </button>`,
})
export class TrLayoutAsideToggleComponent {
  readonly side = input.required<LayoutSide>()
  readonly disabled = input(false)
  private readonly context = inject(TR_LAYOUT_CONTEXT)
  protected label() {
    const open = this.context.isOpen(this.side())
    return this.side() === 'left'
      ? open
        ? 'Collapse navigation'
        : 'Expand navigation'
      : open
        ? 'Hide side panel'
        : 'Show side panel'
  }
  protected toggle() {
    if (!this.disabled()) this.context.toggle(this.side())
  }
}
