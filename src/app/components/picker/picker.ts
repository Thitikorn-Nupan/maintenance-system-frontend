import {ChangeDetectorRef, Directive, ElementRef, HostListener, inject, Input, OnDestroy, ViewChild} from '@angular/core';
import {ControlValueAccessor} from "@angular/forms";

/** Space between the panel and the field or the edge of the screen */
const GAP = 6

/** What ms-select and ms-date share: a form field with a panel that opens over everything else, also over a dialog */
@Directive()
export abstract class Picker implements ControlValueAccessor, OnDestroy {

  /** For the label: <label for="..."> */
  @Input({required: true}) public inputId! : string
  @Input() public invalid = false
  /** Id of the element with the error message */
  @Input() public describedBy = ''

  @ViewChild('control') protected control! : ElementRef<HTMLElement>
  @ViewChild('panel') protected panel! : ElementRef<HTMLElement>

  protected isOpen = false
  protected disabled = false
  protected readonly host : ElementRef<HTMLElement> = inject(ElementRef)
  protected readonly changes = inject(ChangeDetectorRef)
  protected onChange: (value: string) => void = () => {}
  private onTouched: () => void = () => {}

  public abstract writeValue(value: string | null): void

  public registerOnChange(onChange: (value: string) => void): void {
    this.onChange = onChange
  }

  public registerOnTouched(onTouched: () => void): void {
    this.onTouched = onTouched
  }

  public setDisabledState(disabled: boolean): void {
    this.disabled = disabled
    if (disabled) this.close()
  }

  ngOnDestroy(): void {
    this.close()
  }

  protected open(): void {
    if (this.isOpen || this.disabled) return
    this.isOpen = true
    this.changes.detectChanges() // the panel needs its content before it can be measured
    this.panel.nativeElement.showPopover()
    this.place()
    window.addEventListener('scroll', this.place, true)
    window.visualViewport?.addEventListener('resize', this.place)
    document.addEventListener('pointerdown', this.onPointerdown, true)
  }

  protected close(): void {
    if (!this.isOpen) return
    this.isOpen = false
    this.panel.nativeElement.hidePopover()
    window.removeEventListener('scroll', this.place, true)
    window.visualViewport?.removeEventListener('resize', this.place)
    document.removeEventListener('pointerdown', this.onPointerdown, true)
  }

  protected closeAndFocus(): void {
    this.control.nativeElement.focus()
    this.close()
  }

  /** Below the field, or above it when there is more room, and always inside the part of the screen a keyboard leaves free */
  protected readonly place = (): void => {
    const panel = this.panel.nativeElement
    const field = this.control.nativeElement.getBoundingClientRect()
    const top = window.visualViewport?.offsetTop ?? 0
    const bottom = top + (window.visualViewport?.height ?? window.innerHeight)
    panel.style.minWidth = `${field.width}px`
    const {offsetWidth: width, offsetHeight: height} = panel
    const below = field.bottom + GAP
    const above = field.top - GAP - height
    const y = below + height <= bottom - GAP || above < top + GAP ? below : above
    panel.style.top = `${Math.max(top + GAP, Math.min(y, bottom - GAP - height))}px`
    panel.style.left = `${Math.max(GAP, Math.min(field.left, document.documentElement.clientWidth - GAP - width))}px`
  }

  /** Esc closes the panel only, not the dialog around it */
  @HostListener('keydown.escape', ['$event'])
  protected onEscape(event: Event): void {
    if (!this.isOpen) return
    event.preventDefault()
    event.stopPropagation()
    this.closeAndFocus()
  }

  @HostListener('focusout', ['$event'])
  protected onFocusout({relatedTarget}: FocusEvent): void {
    if (this.host.nativeElement.contains(relatedTarget as Node | null)) return
    if (!relatedTarget && this.isOpen) return // the focused button was replaced, or the user went to another window
    this.close()
    this.onTouched()
  }

  private readonly onPointerdown = ({target}: Event): void => {
    if (this.host.nativeElement.contains(target as Node)) return
    this.close()
    this.changes.markForCheck()
  }

}
