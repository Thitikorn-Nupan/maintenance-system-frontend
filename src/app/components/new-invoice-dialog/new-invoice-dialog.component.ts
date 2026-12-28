import {Component, ElementRef, EventEmitter, OnInit, Output, ViewChild} from '@angular/core';
import {FormControl, FormGroup, ValidatorFn} from "@angular/forms";
import {forkJoin} from "rxjs";
import {reasonOf} from "../../alerts/alert.interceptor";
import {Company} from "../../entities/company";
import {Problem} from "../../entities/problem";
import {User} from "../../entities/user";
import {CompanyService} from "../../services/company.service";
import {InvoiceService} from "../../services/invoice.service";
import {ProblemService} from "../../services/problem.service";
import {UserService} from "../../services/user.service";
import {jobDays} from "../../utils/job-days";
import {matchesSearch} from "../../utils/matches-search";
import {typeIcon} from "../../utils/type-icon";
import {dateOrder, errorOf, positiveNumber, required, today, toNumber} from "../../validation/validators";
import {DialogComponent} from "../dialog/dialog.component";

const chosen = (message: string): ValidatorFn => control => control.value === null ? {message} : null

/** Form in a modal that bills a resident for work: who, what type of work, which company that does it, and the cost */
@Component({
  selector: 'ms-new-invoice-dialog',
  templateUrl: './new-invoice-dialog.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/dialog.css', '../../styles/form.css', '../../styles/choices.css', './new-invoice-dialog.component.css']
})
export class NewInvoiceDialogComponent implements OnInit {

  @Output() public readonly closed = new EventEmitter<void>()
  @Output() public readonly created = new EventEmitter<void>()

  @ViewChild(DialogComponent) private dialog! : DialogComponent

  protected state : 'loading' | 'ready' | 'error' = 'loading'
  protected residents : User[] = []
  protected types : Problem[] = []
  private companies : Company[] = []

  protected searchText = ''
  protected saving = false
  protected askDiscard = false
  protected failure = ''
  protected readonly errorOf = errorOf
  protected readonly typeIcon = typeIcon
  protected readonly jobDays = jobDays

  protected readonly form = new FormGroup({
    uid: new FormControl<number | null>(null, chosen('Choose the resident who gets this invoice.')),
    pid: new FormControl<number | null>(null, chosen('Choose the type of work.')),
    cid: new FormControl<number | null>(null, chosen('Choose the company that did the work.')),
    cost: new FormControl('', {nonNullable: true, validators: positiveNumber}),
    dateStart: new FormControl(today(), {nonNullable: true, validators: required('Choose a start date.')}),
    dateEnd: new FormControl(today(), {nonNullable: true, validators: required('Choose an end date.')}),
    description: new FormControl('', {nonNullable: true, validators: required('Describe the work that was done.')}),
  }, {validators: dateOrder('dateStart', 'dateEnd')})

  constructor(private readonly userService: UserService,
              private readonly problemService: ProblemService,
              private readonly companyService: CompanyService,
              private readonly invoiceService: InvoiceService,
              private readonly host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.load()
  }

  protected load(): void {
    this.state = 'loading'
    forkJoin([this.userService.getAllUsers(), this.problemService.getAllProblems(), this.companyService.getAllCompanies()]).subscribe({
      next: ([users, types, companies]) => {
        this.residents = users
          .filter(user => user.authorities === 'user')
          .sort((a, b) => (a.fullname ?? '').localeCompare(b.fullname ?? ''))
        this.types = types
        this.companies = companies
        this.state = 'ready'
      },
      error: () => (this.state = 'error')
    })
  }

  protected get resident(): User | undefined {
    return this.residents.find(user => user.id === this.form.value.uid)
  }

  protected get visibleResidents(): User[] {
    return this.residents.filter(user => matchesSearch(this.searchText, [user.fullname, user.roomNumber, user.phone]))
  }

  protected get type(): Problem | undefined {
    return this.types.find(type => type.pid === this.form.value.pid)
  }

  /** Only the companies that do the chosen type of work */
  protected get matchingCompanies(): Company[] {
    return this.companies.filter(company => this.doesChosenWork(company))
  }

  private doesChosenWork(company: Company): boolean {
    return company.problems.some(problem => problem.pid === this.form.value.pid)
  }

  protected chooseResident(uid: number | null): void {
    this.form.controls.uid.setValue(uid)
    this.form.markAsDirty()
    this.searchText = ''
    // The clicked button is gone now, so the focus goes to what replaced it
    setTimeout(() => this.focus(uid === null ? '#resident-search' : '.chosen button'))
  }

  protected onTypeChosen(): void {
    const matching = this.matchingCompanies
    const {cid} = this.form.controls
    if (matching.length === 1) cid.setValue(matching[0].cid)
    else if (!matching.some(company => company.cid === cid.value)) cid.reset()
  }

  protected save(): void {
    if (this.saving) return
    this.form.markAllAsTouched()
    if (this.form.invalid) {
      const {uid, pid, cid} = this.form.controls
      this.focus(uid.invalid ? '#resident-search' : pid.invalid ? '.work-types input' : cid.invalid ? '.companies input, .companies a'
        : this.host.nativeElement.querySelector('.field .ng-invalid') ? '.field .ng-invalid' : '#new-date-end') // only the order of the dates is wrong
      return
    }
    const {uid, pid, cid, cost, dateStart, dateEnd, description} = this.form.getRawValue()
    this.failure = ''
    this.saving = true
    this.form.disable()
    this.invoiceService.addInvoice({
      dateCreate: today(),
      invoiceDetail: {uid: uid!, pid: pid!, cid: cid!, cost: toNumber(cost), dateStart, dateEnd, description: description.trim()}
    }).subscribe({
      next: () => {
        this.created.emit()
        this.closeNow()
      },
      error: response => {
        this.saving = false
        this.form.enable()
        this.failure = reasonOf(response)
      }
    })
  }

  protected leave(): void {
    if (this.saving) return
    if (this.form.dirty) this.askDiscard = true
    else this.closeNow()
  }

  protected closeNow(): void {
    this.dialog.close()
    this.closed.emit()
  }

  private focus(selector: string): void {
    this.host.nativeElement.querySelector<HTMLElement>(selector)?.focus()
  }

}
