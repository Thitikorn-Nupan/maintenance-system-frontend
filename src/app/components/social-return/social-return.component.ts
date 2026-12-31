import {Component, ElementRef, Input, OnDestroy, OnInit} from '@angular/core';
import {Location} from "@angular/common";
import {HttpErrorResponse} from "@angular/common/http";
import {FormControl, FormGroup} from "@angular/forms";
import {Router} from "@angular/router";
import {finalize, Observable} from "rxjs";
import {reasonOf} from "../../alerts/alert.interceptor";
import {AccountService} from "../../services/account.service";
import {SocialLoginService, SocialProvider, SocialResult, SocialTrip, titleOf} from "../../services/social-login.service";
import {WebStorageService} from "../../services/web-storage.service";
import {Countdown} from "../../utils/countdown";
import {email, errorOf, required} from "../../validation/validators";

/** What a reload brings back: a phone may drop this page while somebody looks for the code in their mail app */
interface Progress {
  readonly newcomer : SocialResult
  readonly remember : boolean
  readonly fullname : string
  /** Where the code went; empty before that */
  readonly sentTo : string
  readonly sendAgainAt : number
}

const PROGRESS = 'socialSignUp'
const CODE_LENGTH = 6
const SECONDS_BETWEEN_EMAILS = 60 // the backend has the same rule

/**
 * Where LINE and Google send people back to. Whoever has been here before goes on to their first page. Somebody new checks
 * their name, and without an email from LINE or Google they enter one and confirm it with a code
 */
@Component({
  selector: 'app-social-return',
  templateUrl: './social-return.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/form.css', '../../styles/auth.css', '../confirm-email/confirm-email.component.css', './social-return.component.css']
})
export class SocialReturnComponent implements OnInit, OnDestroy {

  /** From the address. LINE and Google send either a code or an error */
  @Input() public code? : string
  @Input() public state? : string
  @Input() public error? : string

  protected provider : SocialProvider | null = null
  /** What we know about somebody new; null until then */
  protected newcomer : SocialResult | null = null
  protected sentTo = ''
  protected sentAgain = false
  protected busy = false
  protected failure = ''
  protected pictureFailed = false
  protected readonly countdown = new Countdown()
  protected readonly titleOf = titleOf
  protected readonly errorOf = errorOf
  private remember = false

  protected readonly details = new FormGroup({
    fullname: new FormControl('', {nonNullable: true, validators: required('Enter your full name.')}),
    email: new FormControl('', {nonNullable: true, validators: email}),
  })

  protected readonly answer = new FormControl('', {nonNullable: true, validators: control =>
    control.value.length === CODE_LENGTH ? null : {message: `Enter the ${CODE_LENGTH} digits from the email.`}})

  constructor(private readonly socialLoginService: SocialLoginService,
              private readonly accountService: AccountService,
              private readonly webStorageService: WebStorageService,
              private readonly router: Router,
              private readonly location: Location,
              private readonly host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    const {code, state, error} = this
    if (!state && this.restore()) return
    const trip = this.socialLoginService.finishTrip(state)
    this.location.replaceState(this.location.path().split('?')[0]) // a code works once, so nothing is lost by hiding it
    this.provider = trip?.provider ?? null
    this.remember = !!trip?.remember
    if (trip?.purpose === 'connect') this.connect(trip, code)
    else if (!trip) this.failure = 'This took too long, or was started in another browser. Try again from the login page.'
    else if (!code) this.failure = /denied/i.test(error ?? '') ? `You cancelled logging in with ${titleOf(trip.provider)}.` : `${titleOf(trip.provider)} could not log you in. Try again.`
    else this.socialLoginService.login({provider: trip.provider, code, nonce: trip.nonce, codeVerifier: trip.codeVerifier}).subscribe({
      next: result => {
        if (result.token) this.enter(result)
        else this.welcome(result, result.fullname ?? '')
      },
      error: response => (this.failure = reasonOf(response))
    })
  }

  ngOnDestroy(): void {
    this.countdown.stop()
  }

  /** The first form: either finishes right away, or sends the code. Sending it again also ends up here */
  protected saveDetails(): void {
    if (this.busy) return
    this.failure = ''
    this.details.markAllAsTouched()
    if (this.details.invalid) {
      this.focus('input.ng-invalid')
      return
    }
    const {fullname, email} = this.details.getRawValue()
    const {ticket, email: proved} = this.newcomer!
    if (proved) {
      this.send(this.socialLoginService.signUp(ticket!, fullname.trim()), result => this.enter(result))
      return
    }
    this.sentAgain = false
    this.send(this.socialLoginService.sendCode(ticket!, fullname.trim(), email), () => {
      this.sentAgain = this.sentTo === email
      this.sentTo = email
      this.answer.reset()
      const sendAgainAt = Date.now() + SECONDS_BETWEEN_EMAILS * 1000
      this.countdown.startUntil(sendAgainAt)
      this.remind(sendAgainAt)
      this.focus('#social-code')
    })
  }

  /** Keeps the digits, also of a pasted "123 456", and goes on after the last one */
  protected typeCode(field: HTMLInputElement): void {
    const digits = field.value.replace(/\D/g, '').slice(0, CODE_LENGTH)
    if (digits !== field.value) this.answer.setValue(digits)
    this.failure = ''
    if (digits.length === CODE_LENGTH) this.confirm()
  }

  protected confirm(): void {
    if (this.busy) return
    this.failure = ''
    this.answer.markAsTouched()
    if (this.answer.invalid) {
      this.focus('#social-code')
      return
    }
    this.send(this.socialLoginService.confirmCode(this.newcomer!.ticket!, this.answer.value), result => this.enter(result),
      () => this.host.nativeElement.querySelector<HTMLInputElement>('#social-code')?.select())
  }

  protected changeEmail(): void {
    this.sentTo = ''
    this.failure = ''
    this.remind(0)
  }

  private welcome(newcomer: SocialResult, fullname: string): void {
    this.newcomer = newcomer
    this.provider = newcomer.provider
    this.details.setValue({fullname, email: newcomer.email ?? newcomer.suggestedEmail ?? ''})
    this.remind(0)
  }

  private remind(sendAgainAt: number): void {
    const progress : Progress = {
      newcomer: {...this.newcomer!, suggestedEmail: this.details.controls.email.value || null},
      remember: this.remember, fullname: this.details.controls.fullname.value, sentTo: this.sentTo, sendAgainAt
    }
    sessionStorage.setItem(PROGRESS, JSON.stringify(progress))
  }

  private restore(): boolean {
    const progress : Progress | null = JSON.parse(sessionStorage.getItem(PROGRESS) ?? 'null')
    if (!progress) return false
    this.remember = progress.remember
    this.sentTo = progress.sentTo
    this.welcome(progress.newcomer, progress.fullname)
    this.remind(progress.sendAgainAt)
    this.countdown.startUntil(progress.sendAgainAt)
    return true
  }

  /** The account settings show how it went, together with the alert at the top */
  private connect(trip: SocialTrip, code: string | undefined): void {
    const settings = () => this.router.navigate(['/user-edit-form'], {replaceUrl: true})
    if (!code) {
      settings()
      return
    }
    this.accountService.connectSocial({provider: trip.provider, code, nonce: trip.nonce, codeVerifier: trip.codeVerifier})
      .subscribe({next: settings, error: settings})
  }

  private send<T>(request: Observable<T>, done: (answer: T) => void, failed: () => void = () => {}): void {
    this.busy = true
    request.pipe(finalize(() => (this.busy = false))).subscribe({
      next: done,
      error: (response: HttpErrorResponse) => {
        this.failure = reasonOf(response)
        if (/took too long/.test(this.failure)) { // the backend forgot about them, so this page has to start over
          this.newcomer = null
          sessionStorage.removeItem(PROGRESS)
        } else failed()
      }
    })
  }

  private enter({token}: SocialResult): void {
    sessionStorage.removeItem(PROGRESS)
    this.webStorageService.startSession({token: token!}, this.remember)
    window.location.assign(this.webStorageService.startPage()) // a full load, like after the login form
  }

  /** After the page shows it */
  private focus(selector: string): void {
    setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>(selector)?.focus())
  }

}
