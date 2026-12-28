import {Component, ElementRef, EventEmitter, forwardRef, Input, Output, ViewChild} from '@angular/core';
import {NG_VALUE_ACCESSOR} from "@angular/forms";
import {Picker} from "../picker/picker";

export type Option = {value: string, label: string, /** Shown small on the right */ note?: string}

/** Longer lists get a search field */
const SEARCH_FROM = 9

/** A dropdown: <ms-select inputId="province" formControlName="province" [options]="provinces" placeholder="Choose a province"> */
@Component({
  selector: 'ms-select',
  templateUrl: './select.component.html',
  styleUrls: ['../../styles/picker.css', './select.component.css'],
  providers: [{provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SelectComponent), multi: true}]
})
export class SelectComponent extends Picker {

  @Input({required: true}) public options : Option[] = []
  @Input() public placeholder = 'Choose'
  @Input() public icon = ''
  /** The user chose an option, and the form already has it */
  @Output() public readonly chosen = new EventEmitter<string>()

  @ViewChild('search') private search? : ElementRef<HTMLInputElement>

  protected value = ''
  /** The options that match the search */
  protected shown : Option[] = []
  /** The option the arrow keys are on */
  protected active = -1

  public writeValue(value: string | null): void {
    this.value = value ?? ''
    this.changes.markForCheck()
  }

  protected get selected(): Option | undefined {
    return this.value ? this.options.find(({value}) => value === this.value) ?? {value: this.value, label: this.value} : undefined
  }

  protected get hasSearch(): boolean {
    return this.options.length >= SEARCH_FROM
  }

  protected toggle(): void {
    if (this.isOpen) return this.close()
    this.shown = this.options
    this.active = this.options.findIndex(({value}) => value === this.value)
    this.open()
    this.showActive()
    // On a phone the keyboard would cover the list before the user has seen it
    if (!matchMedia('(pointer: coarse)').matches) this.search?.nativeElement.focus()
  }

  protected onSearch(text: string): void {
    const query = text.trim().toLowerCase()
    this.shown = this.options.filter(({label, note}) => `${label} ${note ?? ''}`.toLowerCase().includes(query))
    this.active = query && this.shown.length ? 0 : -1
    this.changes.detectChanges()
    this.place()
  }

  protected choose({value}: Option): void {
    this.closeAndFocus()
    if (value === this.value) return
    this.value = value
    this.onChange(value)
    this.chosen.emit(value)
  }

  protected onKeydown(event: KeyboardEvent): void {
    const {key} = event
    const typing = event.target === this.search?.nativeElement
    if (!this.isOpen) {
      if (key !== 'ArrowDown' && key !== 'ArrowUp') return
      this.toggle()
    } else if (key === 'Tab') {
      return this.closeAndFocus() // and the browser goes on to the next field
    } else if (key === 'Enter' || (key === ' ' && !typing)) {
      if (this.shown[this.active]) this.choose(this.shown[this.active])
    } else if (key === 'ArrowDown') {
      this.active = Math.min(this.active + 1, this.shown.length - 1)
    } else if (key === 'ArrowUp') {
      this.active = Math.max(this.active - 1, 0)
    } else if (key === 'Home' && !typing) {
      this.active = 0
    } else if (key === 'End' && !typing) {
      this.active = this.shown.length - 1
    } else {
      return
    }
    event.preventDefault()
    if (this.isOpen) this.showActive()
  }

  /** Keeps the focus where it is, except for the search field */
  protected onMousedown(event: Event): void {
    if (event.target !== this.search?.nativeElement) event.preventDefault()
  }

  private showActive(): void {
    this.changes.detectChanges()
    this.panel.nativeElement.querySelector('.active')?.scrollIntoView({block: 'nearest'})
  }

}
