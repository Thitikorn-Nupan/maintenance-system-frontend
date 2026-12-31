import {Component, ElementRef, OnDestroy} from '@angular/core';
import {HttpErrorResponse} from "@angular/common/http";
import {FormControl, FormGroup} from "@angular/forms";
import {reasonOf} from "../../alerts/alert.interceptor";
import {UserAuthenticateService} from "../../services/user-authenticate.service";
import {Countdown} from "../../utils/countdown";
import {email, errorOf, required} from "../../validation/validators";

const SECONDS_BETWEEN_EMAILS = 60 // the backend has the same rule

/**
 * Makes a resident's account. We send a link to the email first, and whoever opens it chooses a password (see
 * SetPasswordComponent). An admin adds the room and phone afterwards, on the users page
 */
@Component({
  selector: 'app-sign-up',
  templateUrl: './sign-up.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/form.css', '../../styles/auth.css', '../confirm-email/confirm-email.component.css', './sign-up.component.css']
})
export class SignUpComponent implements OnDestroy {

  protected sending = false
  protected failure = ''
  /** Where the link went; empty while filling in the form */
  protected sentTo = ''
  protected sentAgain = false
  protected readonly countdown = new Countdown()

  protected readonly form = new FormGroup({
    fullname: new FormControl('', {nonNullable: true, validators: required('Enter your full name.')}),
    email: new FormControl('', {nonNullable: true, validators: email}),
  })

  protected readonly errorOf = errorOf

  constructor(private readonly userAuthenticateService: UserAuthenticateService, private readonly host: ElementRef<HTMLElement>) {}

  ngOnDestroy(): void {
    this.countdown.stop()
  }

  /** Also sends the link again */
  protected signUp(): void {
    if (this.sending) return
    this.failure = ''
    this.form.markAllAsTouched()
    if (this.form.invalid) {
      this.host.nativeElement.querySelector<HTMLElement>('input.ng-invalid')?.focus()
      return
    }
    const {fullname, email} = this.form.getRawValue()
    this.sending = true
    this.sentAgain = false
    this.userAuthenticateService.signUp({fullname: fullname.trim(), email}).subscribe({
      next: () => {
        this.sending = false
        this.sentAgain = this.sentTo === email
        this.sentTo = email
        this.countdown.startUntil(Date.now() + SECONDS_BETWEEN_EMAILS * 1000)
      },
      error: (response: HttpErrorResponse) => {
        this.sending = false
        this.failure = /already in use/.test(response.error?.message)
          ? 'This email already has an account. Log in instead.'
          : reasonOf(response)
      }
    })
  }

  protected changeEmail(): void {
    this.sentTo = ''
    this.failure = ''
  }

}
