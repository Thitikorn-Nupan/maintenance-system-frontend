import {Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';
import {FormControl, FormGroup} from "@angular/forms";
import {reasonOf} from "../../alerts/alert.interceptor";
import {Company} from "../../entities/company";
import {Problem} from "../../entities/problem";
import {CompanyService} from "../../services/company.service";
import {ProblemService} from "../../services/problem.service";
import {typeIcon} from "../../utils/type-icon";
import {errorOf, phoneDigits, phoneNumber, required} from "../../validation/validators";
import {DialogComponent} from "../dialog/dialog.component";

/** Form in a modal that adds a company, or edits the given one, with the types of work it does */
@Component({
  selector: 'ms-company-dialog',
  templateUrl: './company-dialog.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/dialog.css', '../../styles/form.css', '../../styles/choices.css']
})
export class CompanyDialogComponent implements OnInit {

  /** The company to edit; null adds a new one */
  @Input() public company : Company | null = null
  @Output() public readonly closed = new EventEmitter<void>()
  @Output() public readonly saved = new EventEmitter<void>()

  @ViewChild(DialogComponent) private dialog! : DialogComponent

  protected types : Problem[] = []
  protected typesFailed = false
  protected saving = false
  protected askDiscard = false
  /** Why adding failed. Only saved changes report through the alert at the top */
  protected addError = ''
  protected readonly errorOf = errorOf
  protected readonly typeIcon = typeIcon

  protected readonly form = new FormGroup({
    name: new FormControl('', {nonNullable: true, validators: required('Enter the company name.')}),
    phone: new FormControl('', {nonNullable: true, validators: phoneNumber}),
    address: new FormControl('', {nonNullable: true, validators: required('Enter the address.')}),
    pids: new FormControl<number[]>([], {nonNullable: true, validators: control => control.value.length ? null : {message: 'Choose at least one type of work.'}})
  })

  constructor(private readonly companyService: CompanyService,
              private readonly problemService: ProblemService,
              private readonly host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.loadTypes()
    if (!this.company) return
    const {name, cPhone, address, problems} = this.company
    this.form.reset({name: name ?? '', phone: cPhone ?? '', address: address ?? '', pids: problems.map(problem => problem.pid)})
  }

  protected loadTypes(): void {
    this.typesFailed = false
    this.problemService.getAllProblems().subscribe({
      next: types => (this.types = types),
      error: () => (this.typesFailed = true)
    })
  }

  protected toggleType(pid: number): void {
    const {pids} = this.form.controls
    pids.setValue(pids.value.includes(pid) ? pids.value.filter(id => id !== pid) : [...pids.value, pid])
    pids.markAsDirty()
    pids.markAsTouched()
  }

  protected save(): void {
    if (this.saving) return
    this.form.markAllAsTouched()
    if (this.form.invalid) {
      this.host.nativeElement.querySelector<HTMLElement>('input.ng-invalid, .choices input')?.focus()
      return
    }
    const {name, phone, address, pids} = this.form.getRawValue()
    const company = {name: name.trim(), cPhone: phoneDigits(phone), address: address.trim(), problems: pids.map(pid => ({pid}))}
    this.addError = ''
    this.saving = true
    this.form.disable()
    const request = this.company ? this.companyService.editCompany({cid: this.company.cid, ...company}) : this.companyService.addCompany(company)
    request.subscribe({
      next: done => {
        this.stopSaving()
        if (!done) return
        this.saved.emit()
        this.closeNow()
      },
      error: response => {
        this.stopSaving()
        if (/Duplicate entry .* for key '(?:companies\.)?phone'/.test(response.error?.message)) {
          this.form.controls.phone.setErrors({message: 'Another company already has this phone number.'})
          this.host.nativeElement.querySelector<HTMLElement>('#company-phone')?.focus()
        } else if (!this.company) {
          this.addError = reasonOf(response)
        }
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

  private stopSaving(): void {
    this.saving = false
    this.form.enable()
  }

}
