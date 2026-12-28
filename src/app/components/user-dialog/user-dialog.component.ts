import {formatDate} from '@angular/common';
import {Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';
import {FormControl, FormGroup} from "@angular/forms";
import {reasonOf} from "../../alerts/alert.interceptor";
import {User} from "../../entities/user";
import {UserService} from "../../services/user.service";
import {email, errorOf, newPassword, optional, pastDate, phoneDigits, phoneNumber, required, roomNumber, today} from "../../validation/validators";
import {DialogComponent} from "../dialog/dialog.component";

/** Form in a modal that adds a resident, or edits the given user and their login */
@Component({
  selector: 'ms-user-dialog',
  templateUrl: './user-dialog.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/dialog.css', '../../styles/form.css', '../../styles/choices.css', './user-dialog.component.css']
})
export class UserDialogComponent implements OnInit {

  /** The user to edit; null adds a new one */
  @Input() public user : User | null = null
  @Output() public readonly closed = new EventEmitter<void>()
  @Output() public readonly saved = new EventEmitter<void>()

  @ViewChild(DialogComponent) private dialog! : DialogComponent

  protected saving = false
  protected askDiscard = false
  /** Why adding failed. Only saved changes report through the alert at the top */
  protected addError = ''
  protected readonly today = today()
  protected readonly errorOf = errorOf

  protected readonly form = new FormGroup({
    fullname: new FormControl('', {nonNullable: true, validators: required('Enter the full name.')}),
    roomNumber: new FormControl('', {nonNullable: true, validators: roomNumber}),
    phone: new FormControl('', {nonNullable: true, validators: phoneNumber}),
    birthday: new FormControl('', {nonNullable: true, validators: optional(pastDate)}),
    gender: new FormControl('', {nonNullable: true}),
    email: new FormControl('', {nonNullable: true, validators: optional(email)}),
    password: new FormControl('', {nonNullable: true, validators: optional(newPassword)}),
  }, {validators: form => {
    const {email, password} = form.value
    if (password && !email) return {message: 'Enter the email that goes with this password.'}
    return email && !password && !this.user?.email ? {message: 'Also enter a password for this new login.'} : null
  }})

  constructor(private readonly userService: UserService,
              private readonly host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    if (!this.user) return
    const {fullname, roomNumber: room, phone, birthday, gender, email: address, authorities} = this.user
    if (authorities === 'admin') { // does not need to live in the dormitory, but does need to log in
      this.form.controls.roomNumber.setValidators(optional(roomNumber))
      this.form.controls.phone.setValidators(optional(phoneNumber))
      this.form.controls.email.setValidators(email)
    }
    this.form.reset({
      fullname: fullname ?? '',
      roomNumber: room ?? '',
      phone: phone ?? '',
      birthday: birthday ? formatDate(birthday, 'yyyy-MM-dd', 'en-US') : '',
      gender: gender ?? '',
      email: address ?? ''
    })
  }

  protected save(): void {
    if (this.saving) return
    this.form.markAllAsTouched()
    if (this.form.invalid) {
      const field = this.host.nativeElement.querySelector<HTMLElement>('input.ng-invalid')
        // only half of the login is filled in
        ?? this.host.nativeElement.querySelector<HTMLElement>(this.form.value.email ? '#user-password' : '#user-email')
      field?.focus()
      return
    }
    const values = this.form.getRawValue()
    const user = {
      fullname: values.fullname.trim(),
      roomNumber: values.roomNumber || null,
      phone: phoneDigits(values.phone) || null,
      birthday: values.birthday || null,
      gender: values.gender || null,
      email: values.email || null,
      password: values.password || null
    }

    this.addError = ''
    this.saving = true
    this.form.disable()
    const request = this.user ? this.userService.editUser({id: this.user.id, ...user}) : this.userService.addUser(user)
    request.subscribe({
      next: done => {
        this.stopSaving()
        if (!done) return
        this.saved.emit()
        this.closeNow()
      },
      error: response => {
        this.stopSaving()
        const taken = /Duplicate entry .* for key '(?:users\.)?(phone|email)'/.exec(response.error?.message)?.[1] as 'phone' | 'email' | undefined
        if (taken) {
          this.form.controls[taken].setErrors({message: `Another user already has this ${taken === 'phone' ? 'phone number' : 'email'}.`})
          this.host.nativeElement.querySelector<HTMLElement>(`#user-${taken}`)?.focus()
        } else if (!this.user) {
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
