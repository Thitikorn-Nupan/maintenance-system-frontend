import {Component, DestroyRef, effect, ElementRef, HostListener, inject, OnDestroy, OnInit, untracked} from '@angular/core';
import {formatDate} from "@angular/common";
import {takeUntilDestroyed} from "@angular/core/rxjs-interop";
import {FormControl, FormGroup, ValidatorFn} from "@angular/forms";
import {finalize, Observable} from "rxjs";
import {reasonOf} from "../../alerts/alert.interceptor";
import {AlertService} from "../../alerts/alert.service";
import {Account, AccountService} from "../../services/account.service";
import {SOCIAL_PROVIDERS, SocialLoginService, SocialProvider, titleOf} from "../../services/social-login.service";
import {squarePhoto} from "../../utils/square-photo";
import {email, errorOf, newPassword, formatPhone, mobilePhone, optional, pastDate, phoneDigits, required, today, INVALID_FIELD} from "../../validation/validators";

type Part = 'photo' | 'details' | 'email' | 'password' | 'socials'

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const PHOTO_MEGABYTES = 5

/** Where somebody changes their own photo, details, email and password, and connects LINE and Google. Each part is saved on its own */
@Component({
  selector: 'app-user-edit',
  templateUrl: './user-edit.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/form.css', '../../styles/choices.css', './user-edit.component.css']
})
export class UserEditComponent implements OnInit, OnDestroy {

  protected readonly account = this.accountService.account
  protected loadFailed = false
  /** A chosen photo that is not saved yet, and its address in this browser tab */
  protected newPhoto : {file: Blob, url: string} | null = null
  protected photoError = ''
  protected readonly photoTypes = PHOTO_TYPES.join()
  protected saving : Part | null = null
  protected readonly today = today()
  protected readonly errorOf = errorOf
  protected readonly providers = SOCIAL_PROVIDERS
  protected readonly titleOf = titleOf
  private readonly destroyRef = inject(DestroyRef)

  protected readonly details = new FormGroup({
    fullname: new FormControl('', {nonNullable: true, validators: required('Enter your full name.')}),
    phone: new FormControl('', {nonNullable: true, validators: optional(mobilePhone)}),
    birthday: new FormControl('', {nonNullable: true, validators: optional(pastDate)}),
    gender: new FormControl('', {nonNullable: true}),
  })

  protected readonly login = new FormGroup({
    email: new FormControl('', {nonNullable: true, validators: [email, control =>
      control.value.trim().toLowerCase() === this.account()?.user.email?.toLowerCase() ? {message: 'This is already your email.'} : null]}),
    password: new FormControl('', {nonNullable: true, validators: required('Enter your current password.')}),
  })

  protected readonly password = new FormGroup({
    current: new FormControl('', {nonNullable: true, validators: required('Enter your current password.')}),
    next: new FormControl('', {nonNullable: true, validators: [newPassword, differsFrom('current')]}),
    repeat: new FormControl('', {nonNullable: true, validators: [required('Enter the new password again.'), sameAs('next')]}),
  })

  constructor(private readonly accountService: AccountService,
              private readonly alertService: AlertService,
              private readonly socialLoginService: SocialLoginService,
              private readonly host: ElementRef<HTMLElement>) {
    effect(() => {
      // Something else may have changed, and that keeps what is being typed here
      const account = this.account()
      if (!account) return
      untracked(() => {
        if (!this.details.dirty) this.fillDetails()
        // There is nothing to ask for without a password
        for (const current of [this.login.controls.password, this.password.controls.current]) {
          if (account.hasPassword) current.enable()
          else current.disable()
        }
      })
    })
  }

  ngOnInit(): void {
    this.load()
    // These fields are compared with each other, so changing one may change the message of the next
    const {current, next, repeat} = this.password.controls
    current.valueChanges.subscribe(() => next.updateValueAndValidity())
    next.valueChanges.subscribe(() => repeat.updateValueAndValidity())
  }

  ngOnDestroy(): void {
    this.discardPhoto()
  }

  protected load(): void {
    this.loadFailed = false
    this.accountService.load().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({error: () => (this.loadFailed = true)})
  }

  /** The link in the email opens in another tab, or on a phone. Coming back here shows whether it worked */
  @HostListener('window:focus')
  protected checkPendingEmail(): void {
    const before = this.account()
    if (!before?.pendingEmail || this.saving) return
    this.accountService.load().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: ({user}) => {
        if (user.email !== before.user.email) this.alertService.success(`Your email is now ${user.email}`)
      },
      error: () => {} // the next time, or the next button, will tell
    })
  }

  protected initials({user}: Account): string {
    return user.fullname.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()
  }

  protected async choosePhoto(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0]
    input.value = '' // so that choosing the same file again counts as a change
    if (!file) return
    this.photoError = !PHOTO_TYPES.includes(file.type) ? 'Choose a JPG, PNG or WebP picture.'
      : file.size > PHOTO_MEGABYTES * 1024 * 1024 ? `Choose a picture of up to ${PHOTO_MEGABYTES} MB.` : ''
    if (this.photoError) return
    try {
      const photo = await squarePhoto(file)
      this.discardPhoto()
      this.newPhoto = {file: photo, url: URL.createObjectURL(photo)}
    } catch {
      this.photoError = 'This picture cannot be read. Choose another one.'
    }
  }

  protected discardPhoto(): void {
    if (this.newPhoto) URL.revokeObjectURL(this.newPhoto.url)
    this.newPhoto = null
    this.photoError = ''
  }

  protected savePhoto(): void {
    this.send('photo', this.accountService.savePhoto(this.newPhoto!.file), () => this.discardPhoto())
  }

  protected removePhoto(): void {
    this.send('photo', this.accountService.removePhoto())
  }

  protected saveDetails(): void {
    if (!this.isComplete('details', this.details)) return
    const {fullname, phone, birthday, gender} = this.details.getRawValue()
    this.send('details', this.accountService.saveDetails({
      fullname: fullname.trim(), phone: phoneDigits(phone) || null, birthday: birthday || null, gender: gender || null
    }), () => this.fillDetails())
  }

  /** Shows what is saved */
  protected fillDetails(): void {
    const {fullname, phone, birthday, gender} = this.account()!.user
    this.details.reset({
      fullname, phone: formatPhone(phone ?? ''), birthday: birthday ? formatDate(birthday, 'yyyy-MM-dd', 'en-US') : '', gender: gender ?? ''
    })
  }

  protected changeEmail(): void {
    if (!this.isComplete('email', this.login)) return
    const {email, password} = this.login.getRawValue()
    this.send('email', this.accountService.requestEmailChange(email.trim(), password), () => this.login.reset())
  }

  protected resendEmail(address: string): void {
    this.send('email', this.accountService.resendEmailChange(address))
  }

  protected cancelEmail(): void {
    this.send('email', this.accountService.cancelEmailChange())
  }

  protected changePassword(): void {
    if (!this.isComplete('password', this.password)) return
    const {current, next} = this.password.getRawValue()
    this.send('password', this.accountService.changePassword(current, next), () => this.password.reset())
  }

  protected connect(provider: SocialProvider): void {
    this.saving = 'socials'
    this.socialLoginService.start(provider, 'connect').subscribe({
      error: response => {
        this.saving = null
        this.alertService.error(`${titleOf(provider)} not connected`, reasonOf(response))
      }
    })
  }

  protected disconnect(provider: SocialProvider): void {
    this.send('socials', this.accountService.disconnectSocial(provider))
  }

  /** The back button of the browser may show the page as it was left for LINE or Google */
  @HostListener('window:pageshow', ['$event.persisted'])
  protected onReturn(persisted: boolean): void {
    if (persisted && this.saving === 'socials') this.saving = null
  }

  /** Otherwise shows what to correct */
  private isComplete(part: Part, form: FormGroup): boolean {
    form.markAllAsTouched()
    if (form.invalid) this.host.nativeElement.querySelector(`#${part}`)?.querySelector<HTMLElement>(INVALID_FIELD)?.focus()
    return form.valid
  }

  private send(part: Part, request: Observable<Account>, done: () => void = () => {}): void {
    if (this.saving) return
    this.saving = part
    // The alert at the top tells how it went. After an error the form stays as it was typed
    request.pipe(finalize(() => (this.saving = null))).subscribe({next: done, error: () => {}})
  }

}

function differsFrom(other: string): ValidatorFn {
  return control => control.value && control.value === control.parent?.get(other)?.value
    ? {message: 'Choose a password that differs from the current one.'} : null
}

function sameAs(other: string): ValidatorFn {
  return control => control.value === control.parent?.get(other)?.value ? null : {message: 'The two passwords are not the same.'}
}
