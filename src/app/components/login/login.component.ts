import {Component, ElementRef} from '@angular/core';
import {HttpErrorResponse} from "@angular/common/http";
import {FormControl, FormGroup} from "@angular/forms";
import {reasonOf} from "../../alerts/alert.interceptor";
import {UserAuthenticateService} from "../../services/user-authenticate.service";
import {WebStorageService} from "../../services/web-storage.service";
import {email, errorOf, required} from "../../validation/validators";

/** The first screen of the app. Every other page needs the session that this form starts */
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/form.css', '../../styles/auth.css', './login.component.css']
})
export class LoginComponent {

  protected loggingIn = false
  protected failure = ''
  /** The sign up form sends the new account's email along */
  protected readonly newAccount : string = history.state?.newAccount ?? ''

  protected readonly form = new FormGroup({
    email: new FormControl(this.newAccount || this.webStorageService.getLocal('loginEmail') || '', {nonNullable: true, validators: email}),
    password: new FormControl('', {nonNullable: true, validators: required('Enter your password.')}),
    remember: new FormControl(!!this.webStorageService.getLocal('loginEmail'), {nonNullable: true}),
  })

  protected readonly errorOf = errorOf

  constructor(private readonly userAuthenticateService: UserAuthenticateService,
              private readonly webStorageService: WebStorageService,
              private readonly host: ElementRef<HTMLElement>) {}

  protected login(): void {
    if (this.loggingIn) return
    this.failure = ''
    this.form.markAllAsTouched()
    if (this.form.invalid) {
      this.host.nativeElement.querySelector<HTMLElement>('input.ng-invalid')?.focus()
      return
    }
    const {email, password, remember} = this.form.getRawValue()
    this.loggingIn = true
    this.userAuthenticateService.login({email, password}).subscribe({
      next: response => {
        this.webStorageService.startSession(response, remember)
        if (!this.webStorageService.role()) {
          this.webStorageService.endSession()
          this.fail('This account has no access.')
          return
        }
        // The password itself is left to the browser's password manager
        if (remember) this.webStorageService.setLocal('loginEmail', email)
        else this.webStorageService.remove('loginEmail')
        window.location.assign(this.webStorageService.startPage()) // a full load, because the services read the session only once
      },
      error: (response: HttpErrorResponse) => {
        // Not telling which of the two is wrong, so that nobody can find out which emails exist
        const wrongLogin = /Password didn't match|Email don't exist/.test(response.error?.message)
        this.fail(wrongLogin ? 'The email or password is incorrect.' : reasonOf(response))
      }
    })
  }

  private fail(message: string): void {
    this.loggingIn = false
    this.failure = message
    this.host.nativeElement.querySelector<HTMLInputElement>('#login-password')?.select()
  }

}
