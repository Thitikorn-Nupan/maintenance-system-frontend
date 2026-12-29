import {Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';
import {FormControl, FormGroup} from "@angular/forms";
import {Router} from "@angular/router";
import {Observable} from "rxjs";
import {InvoiceDetail} from "../../entities/invoice-detail";
import {InvoiceDetailService} from "../../services/invoice-detail.service";
import {WebStorageService} from "../../services/web-storage.service";
import {DialogComponent} from "../dialog/dialog.component";
import {jobDays} from "../../utils/job-days";
import {typeIcon} from "../../utils/type-icon";
import {dateOrder, errorOf, positiveNumber, required, toNumber, INVALID_FIELD} from "../../validation/validators";

type Mode = 'view' | 'edit' | 'pdf'

/** Shows one invoice detail in a modal, where an admin can also edit it or open it as a PDF */
@Component({
  selector: 'ms-invoice-dialog',
  templateUrl: './invoice-dialog.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/dialog.css', '../../styles/form.css', './invoice-dialog.component.css']
})
export class InvoiceDialogComponent implements OnInit {

  @Input({required: true}) public ivId! : number
  @Input() public startMode : Mode = 'view'
  @Output() public readonly closed = new EventEmitter<void>()
  @Output() public readonly saved = new EventEmitter<void>()

  @ViewChild(DialogComponent) private dialog? : DialogComponent

  protected detail : InvoiceDetail | null = null
  protected loadFailed = false
  protected mode : Mode = 'view'
  protected saving = false
  /** Asks the backend for the PDF each time the preview is opened */
  protected pdf! : Observable<File>
  /** What to do once the user agrees to lose their edits; null while nothing is being asked */
  protected pendingDiscard : 'close' | 'view' | null = null

  protected readonly form = new FormGroup({
    cost: new FormControl('', {nonNullable: true, validators: positiveNumber}),
    dateStart: new FormControl('', {nonNullable: true, validators: required('Choose a start date.')}),
    dateEnd: new FormControl('', {nonNullable: true, validators: required('Choose an end date.')}),
    description: new FormControl('', {nonNullable: true, validators: required('Describe the work that was done.')}),
  }, {validators: dateOrder('dateStart', 'dateEnd')})

  protected readonly errorOf = errorOf
  protected readonly typeIcon = typeIcon
  protected readonly jobDays = jobDays

  constructor(private readonly invoiceDetailService: InvoiceDetailService,
              private readonly webStorageService: WebStorageService,
              private readonly router: Router,
              private readonly host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.pdf = this.invoiceDetailService.getInvoicePdf(this.ivId)
    this.load()
  }

  protected load(): void {
    this.loadFailed = false
    this.invoiceDetailService.getInvoiceDetail(this.ivId).subscribe({
      next: detail => {
        this.detail = detail
        if (this.startMode === 'edit') this.startEdit()
        else this.mode = this.startMode
      },
      error: () => (this.loadFailed = true)
    })
  }

  protected get descriptionLines(): string[] {
    return (this.detail?.description ?? '').split('\n').map(line => line.trim()).filter(Boolean)
  }

  protected startEdit(): void {
    const {cost, dateStart, dateEnd, description} = this.detail!
    this.form.reset({
      cost: String(cost ?? ''),
      dateStart: String(dateStart ?? ''),
      dateEnd: String(dateEnd ?? ''),
      description: (description ?? '').trim()
    })
    this.showMode('edit')
  }

  protected save(): void {
    if (this.saving) return
    this.form.markAllAsTouched()
    if (this.form.invalid) {
      const form = this.host.nativeElement
      const field = form.querySelector<HTMLElement>(INVALID_FIELD)
        ?? form.querySelector<HTMLElement>('#invoice-date-end') // only the order of the dates is wrong
      field?.focus()
      return
    }
    const values = this.form.getRawValue()
    const current = this.detail!
    const changes = {
      cost: toNumber(values.cost),
      dateStart: values.dateStart as unknown as Date,
      dateEnd: values.dateEnd as unknown as Date,
      description: values.description.trim()
    }
    // The API overwrites the whole row, so the links to the company, resident and type go along
    const body: InvoiceDetail = Object.assign(new InvoiceDetail(), changes, {
      ivId: current.ivId,
      cid: current.company.cid,
      uid: current.user.id,
      pid: current.problem.pid
    })
    this.saving = true
    this.form.disable()
    this.invoiceDetailService.editInvoiceDetail(body).subscribe({
      next: updated => {
        this.stopSaving()
        if (!updated) return
        this.detail = {...current, ...changes}
        this.showMode('view')
        this.saved.emit()
      },
      error: () => this.stopSaving() // the alert tells why, and the edits stay in the form
    })
  }

  /** Closes the dialog or returns to the details, asking first when there are unsaved edits */
  protected leave(to: 'close' | 'view'): void {
    if (this.saving) return
    if (this.mode === 'edit' && this.form.dirty) {
      this.pendingDiscard = to
      return
    }
    this.leaveNow(to)
  }

  protected leaveNow(to: 'close' | 'view'): void {
    if (to === 'close') {
      this.dialog?.close()
      this.closed.emit() // the native close event arrives late; it only covers the browser closing the dialog itself
    } else {
      this.showMode('view')
    }
  }

  protected logInAgain(): void {
    this.router.navigate(['/login']).then(() => this.webStorageService.clearSession())
  }

  private stopSaving(): void {
    this.saving = false
    this.form.enable()
  }

  protected showMode(mode: Mode): void {
    this.mode = mode
    this.pendingDiscard = null
    this.dialog?.focusHeading()
  }

}
