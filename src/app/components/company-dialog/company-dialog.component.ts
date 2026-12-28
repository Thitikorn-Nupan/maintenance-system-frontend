import {Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';
import {FormControl, FormGroup} from "@angular/forms";
import {Company} from "../../entities/company";
import {Problem} from "../../entities/problem";
import {CompanyService} from "../../services/company.service";
import {ProblemService} from "../../services/problem.service";
import {addressForm, formatThaiAddress} from "../../utils/thai-address";
import {typeIcon} from "../../utils/type-icon";
import {errorOf, phoneDigits, phoneNumber, required, INVALID_FIELD} from "../../validation/validators";
import {DialogComponent} from "../dialog/dialog.component";

/** Form in a modal that adds a company, or edits the given one, with the types of work it does */
@Component({
  selector: 'ms-company-dialog',
  templateUrl: './company-dialog.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/dialog.css', '../../styles/form.css', '../../styles/choices.css', './company-dialog.component.css']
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
  /** The address in one line, of a company from before the address had parts; '' for the others */
  protected oldAddress = ''
  /** The old address stays as it is, and its fields are not shown */
  protected keepsAddress = false
  protected readonly errorOf = errorOf
  protected readonly typeIcon = typeIcon

  protected readonly form = new FormGroup({
    name: new FormControl('', {nonNullable: true, validators: required('Enter the company name.')}),
    phone: new FormControl('', {nonNullable: true, validators: phoneNumber}),
    address: addressForm(),
    pids: new FormControl<number[]>([], {nonNullable: true, validators: control => control.value.length ? null : {message: 'Choose at least one type of work.'}})
  })

  constructor(private readonly companyService: CompanyService,
              private readonly problemService: ProblemService,
              private readonly host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.loadTypes()
    if (!this.company) return
    const {name, cPhone, address, postcode, province, district, subdistrict, street, problems} = this.company
    this.form.reset({
      name: name ?? '',
      phone: cPhone ?? '',
      address: {postcode: postcode ?? '', province: province ?? '', district: district ?? '', subdistrict: subdistrict ?? '', street: street ?? ''},
      pids: problems.map(problem => problem.pid)
    })
    if (address && !postcode) {
      this.oldAddress = address
      this.keepAddress()
    }
  }

  protected loadTypes(): void {
    this.typesFailed = false
    this.problemService.getAllProblems().subscribe({
      next: types => (this.types = types),
      error: () => (this.typesFailed = true)
    })
  }

  protected keepAddress(): void {
    this.keepsAddress = true
    this.form.controls.address.reset()
    this.form.controls.address.disable() // does not count for whether the form is complete
  }

  protected changeAddress(): void {
    this.keepsAddress = false
    this.form.controls.address.enable()
    // The postcode is the one part that can be told from the old address for sure
    this.form.controls.address.patchValue({postcode: /\b\d{5}$/.exec(this.oldAddress.trim())?.[0] ?? ''})
    setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('#address-postcode')?.focus())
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
      this.host.nativeElement.querySelector<HTMLElement>(`${INVALID_FIELD}, .choices input`)?.focus()
      return
    }
    const {name, phone, address, pids} = this.form.getRawValue()
    const company = {
      name: name.trim(),
      cPhone: phoneDigits(phone),
      ...(this.keepsAddress
        ? {address: this.oldAddress, postcode: null, province: null, district: null, subdistrict: null, street: null}
        : {...address, address: formatThaiAddress(address)}),
      problems: pids.map(pid => ({pid}))
    }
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
    if (this.keepsAddress) this.form.controls.address.disable()
  }

}
