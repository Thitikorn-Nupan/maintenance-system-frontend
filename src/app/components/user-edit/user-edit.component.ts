import {Component, ElementRef, OnDestroy, OnInit} from '@angular/core';
import {FormControl, FormGroup, ValidatorFn} from "@angular/forms";
import {WebStorageService} from "../../services/web-storage.service";
import {email, errorOf, newPassword, optional, pastDate, phoneNumber, required, today, INVALID_FIELD} from "../../validation/validators";

type Part = 'photo' | 'details' | 'email' | 'password'

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const PHOTO_MEGABYTES = 5

/**
 * Where somebody changes their own photo, details, email and password. Each part is saved on its own.
 * Only the design so far: it checks the input but sends nothing. The name and email come from the login
 */
@Component({
  selector: 'app-user-edit',
  templateUrl: './user-edit.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/form.css', '../../styles/choices.css', './user-edit.component.css']
})
export class UserEditComponent implements OnInit, OnDestroy {

  protected readonly user = this.webStorageService.getUserFormToken()!
  protected readonly initials = this.user.fullname.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()
  /** Address of the chosen photo, which only exists in this browser tab; null shows the initials */
  protected photo : string | null = null
  protected photoError = ''
  protected readonly photoTypes = PHOTO_TYPES.join()
  /** The part whose input was complete when its button was pressed */
  protected checked : Part | null = null
  protected readonly today = today()
  protected readonly errorOf = errorOf

  protected readonly details = new FormGroup({
    fullname: new FormControl(this.user.fullname, {nonNullable: true, validators: required('Enter your full name.')}),
    phone: new FormControl('', {nonNullable: true, validators: optional(phoneNumber)}),
    birthday: new FormControl('', {nonNullable: true, validators: optional(pastDate)}),
    gender: new FormControl('', {nonNullable: true}),
  })

  protected readonly login = new FormGroup({
    email: new FormControl('', {nonNullable: true, validators: [email, control =>
      control.value.trim().toLowerCase() === this.user.email?.toLowerCase() ? {message: 'This is already your email.'} : null]}),
    password: new FormControl('', {nonNullable: true, validators: required('Enter your current password.')}),
  })

  protected readonly password = new FormGroup({
    current: new FormControl('', {nonNullable: true, validators: required('Enter your current password.')}),
    next: new FormControl('', {nonNullable: true, validators: [newPassword, differsFrom('current')]}),
    repeat: new FormControl('', {nonNullable: true, validators: [required('Enter the new password again.'), sameAs('next')]}),
  })

  constructor(private readonly webStorageService: WebStorageService,
              private readonly host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    // These fields are compared with each other, so changing one may change the message of the next
    const {current, next, repeat} = this.password.controls
    current.valueChanges.subscribe(() => next.updateValueAndValidity())
    next.valueChanges.subscribe(() => repeat.updateValueAndValidity())
  }

  ngOnDestroy(): void {
    this.removePhoto()
  }

  protected choosePhoto(input: HTMLInputElement): void {
    const file = input.files?.[0]
    input.value = '' // so that choosing the same file again counts as a change
    if (!file) return
    this.checked = null
    this.photoError = !PHOTO_TYPES.includes(file.type) ? 'Choose a JPG, PNG or WebP picture.'
      : file.size > PHOTO_MEGABYTES * 1024 * 1024 ? `Choose a picture of up to ${PHOTO_MEGABYTES} MB.` : ''
    if (this.photoError) return
    this.removePhoto()
    this.photo = URL.createObjectURL(file)
  }

  protected removePhoto(): void {
    if (this.photo) URL.revokeObjectURL(this.photo)
    this.photo = null
    this.photoError = ''
    this.checked = null
  }

  /** The file has the name of a picture but is not one */
  protected onUnreadablePhoto(): void {
    this.removePhoto()
    this.photoError = 'This picture cannot be read. Choose another one.'
  }

  protected save(part: Part, form: FormGroup): void {
    this.checked = null
    form.markAllAsTouched()
    if (form.invalid) {
      this.host.nativeElement.querySelector(`#${part}`)?.querySelector<HTMLElement>(INVALID_FIELD)?.focus()
      return
    }
    this.checked = part // the request goes here, with alertOn() like the other forms
  }

  protected undo(): void {
    this.details.reset()
    this.checked = null
  }

}

function differsFrom(other: string): ValidatorFn {
  return control => control.value && control.value === control.parent?.get(other)?.value
    ? {message: 'Choose a password that differs from the current one.'} : null
}

function sameAs(other: string): ValidatorFn {
  return control => control.value === control.parent?.get(other)?.value ? null : {message: 'The two passwords are not the same.'}
}
