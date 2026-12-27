import {formatDate} from '@angular/common';
import {Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';
import {AbstractControl, FormControl, FormGroup, ValidationErrors} from "@angular/forms";
import {reasonOf} from "../../alerts/alert.interceptor";
import {Member} from "../../entities/member";
import {MemberService} from "../../services/member.service";
import {DialogComponent} from "../dialog/dialog.component";

const digits = (phone: string): string => phone.replace(/[\s-]/g, '')

const today = (): string => formatDate(new Date(), 'yyyy-MM-dd', 'en-US')

const notBlank = (control: AbstractControl<string>): ValidationErrors | null =>
  control.value.trim() ? null : {required: true}

// The database column holds 4 characters
const roomNumber = (control: AbstractControl<string>): ValidationErrors | null =>
  /^.{1,4}$/.test(control.value.trim()) ? null : {roomNumber: true}

const phoneNumber = (control: AbstractControl<string>): ValidationErrors | null =>
  /^\d{9,10}$/.test(digits(control.value)) ? null : {phoneNumber: true}

const pastDate = (control: AbstractControl<string>): ValidationErrors | null =>
  control.value && control.value <= today() ? null : {pastDate: true}

/** Form in a modal that adds a member, or edits the given one */
@Component({
  selector: 'ms-member-dialog',
  templateUrl: './member-dialog.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/dialog.css', '../../styles/form.css', './member-dialog.component.css']
})
export class MemberDialogComponent implements OnInit {

  /** The member to edit; null adds a new one */
  @Input() public member : Member | null = null
  @Output() public readonly closed = new EventEmitter<void>()
  @Output() public readonly saved = new EventEmitter<void>()

  @ViewChild(DialogComponent) private dialog! : DialogComponent

  protected saving = false
  protected askDiscard = false
  /** Why adding failed. Only saved changes report through the alert at the top */
  protected addError = ''
  protected readonly today = today()

  protected readonly form = new FormGroup({
    fullname: new FormControl('', {nonNullable: true, validators: notBlank}),
    roomNumber: new FormControl('', {nonNullable: true, validators: roomNumber}),
    mPhone: new FormControl('', {nonNullable: true, validators: phoneNumber}),
    birthday: new FormControl('', {nonNullable: true, validators: pastDate}),
    gender: new FormControl('', {nonNullable: true, validators: notBlank}),
  })

  constructor(private readonly memberService: MemberService,
              private readonly host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    if (!this.member) return
    const {fullname, roomNumber, mPhone, birthday, gender} = this.member
    this.form.reset({
      fullname: fullname ?? '',
      roomNumber: roomNumber ?? '',
      mPhone: mPhone ?? '',
      birthday: birthday ? formatDate(birthday, 'yyyy-MM-dd', 'en-US') : '',
      gender: gender ?? ''
    })
  }

  protected isWrong(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name]
    return control.touched && control.invalid
  }

  protected save(): void {
    if (this.saving) return
    this.form.markAllAsTouched()
    if (this.form.invalid) {
      this.host.nativeElement.querySelector<HTMLElement>('input.ng-invalid')?.focus()
      return
    }
    const values = this.form.getRawValue()
    const member: Member = Object.assign(new Member(), {
      fullname: values.fullname.trim(),
      roomNumber: values.roomNumber.trim(),
      mPhone: digits(values.mPhone),
      birthday: values.birthday as unknown as Date,
      gender: values.gender
    })
    if (this.member) member.mid = this.member.mid

    this.addError = ''
    this.saving = true
    this.form.disable()
    const request = this.member ? this.memberService.editMember(member) : this.memberService.addMember(member)
    request.subscribe({
      next: done => {
        this.stopSaving()
        if (!done) return
        this.saved.emit()
        this.closeNow()
      },
      error: response => {
        this.stopSaving()
        if (response.error?.message?.includes('Duplicate entry')) { // the phone number is the only unique column
          this.form.controls.mPhone.setErrors({taken: true})
          this.host.nativeElement.querySelector<HTMLElement>('#member-phone')?.focus()
        } else if (!this.member) {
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
