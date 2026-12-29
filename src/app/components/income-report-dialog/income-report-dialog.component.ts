import {Component, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';
import {formatDate} from "@angular/common";
import {takeUntilDestroyed} from "@angular/core/rxjs-interop";
import {FormControl, FormGroup} from "@angular/forms";
import {Observable} from "rxjs";
import {Problem} from "../../entities/problem";
import {InvoiceService} from "../../services/invoice.service";
import {dateOrder, errorOf, required, today} from "../../validation/validators";
import {DialogComponent} from "../dialog/dialog.component";
import {Option} from "../select/select.component";

const ALL = 'all'
const OWN_DATES = 'own'

const iso = (year: number, month: number, day: number): string => formatDate(new Date(year, month, day), 'yyyy-MM-dd', 'en-US')

/** The periods to choose from. Day 0 is the last day of the month before */
function periods(): (Option & {from?: string, to?: string})[] {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const nameOf = (month: number): string => formatDate(new Date(year, month, 1), 'MMM y', 'en-US')
  return [
    {value: ALL, label: 'All time'},
    {value: 'month', label: 'This month', note: nameOf(month), from: iso(year, month, 1), to: iso(year, month + 1, 0)},
    {value: 'last-month', label: 'Last month', note: nameOf(month - 1), from: iso(year, month - 1, 1), to: iso(year, month, 0)},
    {value: 'year', label: 'This year', note: String(year), from: iso(year, 0, 1), to: iso(year, 11, 31)},
    {value: 'last-year', label: 'Last year', note: String(year - 1), from: iso(year - 1, 0, 1), to: iso(year - 1, 11, 31)},
    {value: OWN_DATES, label: 'Choose dates'}
  ]
}

/** What was billed in a period, to look at and then download as PDF or Excel */
@Component({
  selector: 'ms-income-report-dialog',
  templateUrl: './income-report-dialog.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/form.css', '../../styles/choices.css', './income-report-dialog.component.css']
})
export class IncomeReportDialogComponent implements OnInit {

  /** The types of work that were billed */
  @Input({required: true}) public problems! : Problem[]
  /** The name of the type of work to start with, or null for all */
  @Input() public type : string | null = null
  @Output() public readonly closed = new EventEmitter<void>()

  @ViewChild(DialogComponent) protected dialog! : DialogComponent

  protected readonly OWN_DATES = OWN_DATES
  protected readonly periods = periods()
  protected types : Option[] = []
  protected readonly errorOf = errorOf
  protected file : Observable<File> | null = null
  protected readonly form = new FormGroup({
    period: new FormControl(ALL, {nonNullable: true}),
    from: new FormControl(iso(new Date().getFullYear(), new Date().getMonth(), 1), {nonNullable: true, validators: required('Choose the first day.')}),
    to: new FormControl(today(), {nonNullable: true, validators: required('Choose the last day.')}),
    type: new FormControl(ALL, {nonNullable: true}),
    format: new FormControl<'pdf' | 'excel'>('pdf', {nonNullable: true}),
  }, {validators: dateOrder('from', 'to')})

  constructor(private readonly invoiceService: InvoiceService) {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.prepare())
  }

  ngOnInit(): void {
    const names = new Map(this.problems.map(({pid, type}) => [String(pid), type]))
    this.types = [
      {value: ALL, label: 'All types of work'},
      ...[...names].map(([value, label]) => ({value, label})).sort((a, b) => a.label.localeCompare(b.label))
    ]
    this.form.patchValue({type: this.types.find(({label}) => label === this.type)?.value ?? ALL}) // which prepares the first preview
  }

  private prepare(): void {
    const {period, type, format, ...ownDates} = this.form.getRawValue()
    const {from, to} = period === OWN_DATES ? ownDates : this.periods.find(({value}) => value === period)!
    const ready = period !== OWN_DATES || this.form.valid
    this.file = ready ? this.invoiceService.getIncomeReport(format, {
      ...from && {from}, ...to && {to}, ...type !== ALL && {pid: Number(type)}
    }) : null
  }

}
