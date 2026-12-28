import {Component, forwardRef, Input} from '@angular/core';
import {formatDate} from "@angular/common";
import {NG_VALIDATORS, NG_VALUE_ACCESSOR, ValidationErrors, Validator} from "@angular/forms";
import {Picker} from "../picker/picker";
import {today} from "../../validation/validators";

type View = 'days' | 'months' | 'years'
/** `value` is a date, a month or a year: 2026-12-28, 2026-12 or 2026 */
type Cell = {value: string, label: string, name: string, outside: boolean}

const YEARS = 20
const COLUMNS : Record<View, number> = {days: 7, months: 3, years: 4}
const LENGTH : Record<View, number> = {days: 10, months: 7, years: 4}

const format = (date: Date, pattern: string): string => formatDate(date, pattern, 'en-US')
const iso = (date: Date): string => format(date, 'yyyy-MM-dd')
/** Not new Date('2026-12-28'), which is midnight in London */
const toDate = (value: string): Date => {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

/** Reads 28/12/2026, 28-12-2026, 28.12.2026 and 28122026. '' when it is not a date */
const parse = (text: string): string => {
  const [, day, month, year] = /^(\d{1,2})[/.\- ]?(\d{1,2})[/.\- ]?([1-9]\d{3})$/.exec(text.trim()) ?? []
  if (!year) return ''
  const date = new Date(+year, +month - 1, +day)
  return date.getMonth() === +month - 1 && date.getDate() === +day ? iso(date) : ''
}

/** A date field. Its value is text like 2026-12-28, the same as <input type="date"> */
@Component({
  selector: 'ms-date',
  templateUrl: './date.component.html',
  styleUrls: ['../../styles/picker.css', './date.component.css'],
  providers: [
    {provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DateComponent), multi: true},
    {provide: NG_VALIDATORS, useExisting: forwardRef(() => DateComponent), multi: true}
  ]
})
export class DateComponent extends Picker implements Validator {

  /** The first and last date the calendar offers */
  @Input() public min = ''
  @Input() public max = ''
  @Input() public clearable = false
  /** Starts with the year while the field is empty, for dates long ago */
  @Input() public yearFirst = false

  protected value = ''
  protected text = ''
  protected view : View = 'days'
  protected cells : Cell[] = []
  /** The date the arrow keys are on. The calendar shows the month or the years around it */
  protected cursor = new Date()
  protected today = today()
  protected readonly weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
  /** On a phone the calendar opens instead of the keyboard */
  protected readonly touchScreen = matchMedia('(pointer: coarse)').matches

  public writeValue(value: string | null): void {
    this.value = value ?? ''
    this.text = this.value ? format(toDate(this.value), 'dd/MM/yyyy') : ''
    this.changes.markForCheck()
  }

  public validate(): ValidationErrors | null {
    return this.text.trim() && !this.value ? {message: 'Enter a date like 28/12/2026.'} : null
  }

  protected get title(): string {
    if (this.view === 'days') return format(this.cursor, 'MMMM y')
    return this.view === 'months' ? format(this.cursor, 'y') : `${this.cells[0].label} – ${this.cells[YEARS - 1].label}`
  }

  protected get columns(): number {
    return COLUMNS[this.view]
  }

  /** The cell for the arrow keys, for today and for the chosen date */
  protected isAt(cell: Cell, value: string): boolean {
    return cell.value === value.slice(0, LENGTH[this.view])
  }

  protected get cursorValue(): string {
    return iso(this.cursor)
  }

  protected isDisabled(value: string): boolean {
    return (!!this.min && value < this.min.slice(0, value.length)) || (!!this.max && value > this.max.slice(0, value.length))
  }

  protected onText(text: string): void {
    this.text = text
    this.value = parse(text)
    this.onChange(this.value)
    if (this.isOpen && this.value) this.show('days', toDate(this.value))
  }

  protected tidy(): void {
    if (this.value) this.text = format(toDate(this.value), 'dd/MM/yyyy')
  }

  protected openCalendar(): void {
    if (this.isOpen) return
    this.today = today()
    const start = [this.value, this.today, this.min].find(date => date && !this.isDisabled(date)) ?? this.max
    this.show(this.yearFirst && !this.value ? 'years' : 'days', toDate(start))
    this.open()
  }

  protected toggle(): void {
    if (this.isOpen) return this.close()
    this.openCalendar()
    this.focusCursor()
  }

  protected onInputKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      this.openCalendar()
      this.focusCursor()
    } else if (event.key === 'Enter') {
      this.close() // and the form is submitted
    }
  }

  protected onCellKeydown(event: KeyboardEvent): void {
    const steps : Record<string, number> = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -this.columns, ArrowDown: this.columns}
    if (steps[event.key]) this.show(this.view, this.moved(steps[event.key]))
    else if (event.key === 'PageUp') this.turnPage(-1)
    else if (event.key === 'PageDown') this.turnPage(1)
    else return
    event.preventDefault()
    this.focusCursor()
  }

  protected turnPage(direction: 1 | -1): void {
    const months = {days: 1, months: 12, years: 12 * YEARS}[this.view]
    this.show(this.view, this.addMonths(direction * months))
  }

  protected switchView(): void {
    this.show(this.view === 'days' ? 'years' : 'days', this.cursor)
  }

  protected choose({value}: Cell): void {
    if (this.isDisabled(value)) return
    if (this.view === 'days') return this.set(value)
    const keyboard = this.panel.nativeElement.contains(document.activeElement)
    const [year, month] = value.split('-').map(Number)
    const cursor = this.addMonths((year - this.cursor.getFullYear()) * 12 + (month ? month - 1 - this.cursor.getMonth() : 0))
    this.show(this.view === 'years' ? 'months' : 'days', cursor)
    if (keyboard) this.focusCursor()
  }

  protected set(value: string): void {
    this.writeValue(value)
    this.onChange(value)
    this.closeAndFocus()
  }

  private show(view: View, cursor: Date): void {
    this.view = view
    this.cursor = cursor
    const year = cursor.getFullYear()
    const month = cursor.getMonth()
    if (view === 'days') {
      const first = new Date(year, month, 1)
      this.cells = Array.from({length: 42}, (_, index) => new Date(year, month, 1 - first.getDay() + index)).map(date => ({
        value: iso(date), label: String(date.getDate()), name: format(date, 'EEEE d MMMM y'), outside: date.getMonth() !== month
      }))
    } else if (view === 'months') {
      this.cells = Array.from({length: 12}, (_, index) => new Date(year, index, 1)).map(date => ({
        value: format(date, 'yyyy-MM'), label: format(date, 'MMM'), name: format(date, 'MMMM y'), outside: false
      }))
    } else {
      const from = year - year % YEARS
      this.cells = Array.from({length: YEARS}, (_, index) => String(from + index)).map(value => ({value, label: value, name: value, outside: false}))
    }
    if (!this.isOpen) return
    this.changes.detectChanges()
    this.place()
  }

  private moved(steps: number): Date {
    if (this.view !== 'days') return this.addMonths(this.view === 'months' ? steps : steps * 12)
    return new Date(this.cursor.getFullYear(), this.cursor.getMonth(), this.cursor.getDate() + steps)
  }

  /** 31 January and a month later is the last day of February */
  private addMonths(months: number): Date {
    const year = this.cursor.getFullYear()
    const month = this.cursor.getMonth() + months
    return new Date(year, month, Math.min(this.cursor.getDate(), new Date(year, month + 1, 0).getDate()))
  }

  private focusCursor(): void {
    this.changes.detectChanges()
    this.panel.nativeElement.querySelector<HTMLElement>('.cell[tabindex="0"]')?.focus()
  }

}
