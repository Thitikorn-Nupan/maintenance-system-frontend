import {Component, ElementRef} from '@angular/core';
import {HttpErrorResponse} from "@angular/common/http";
import {FormControl, FormGroup} from "@angular/forms";
import {Router} from "@angular/router";
import {reasonOf} from "../../alerts/alert.interceptor";
import {UserAuthenticateService} from "../../services/user-authenticate.service";
import {email, errorOf, newPassword, required} from "../../validation/validators";

/** Makes a resident's account. An admin adds the room and phone afterwards, on the users page */
@Component({
  selector: 'app-sign-up',
  templateUrl: './sign-up.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/form.css', '../../styles/auth.css']
})
export class SignUpComponent {

  protected saving = false
  protected failure = ''

  protected readonly form = new FormGroup({
    fullname: new FormControl('', {nonNullable: true, validators: required('Enter your full name.')}),
    email: new FormControl('', {nonNullable: true, validators: email}),
    password: new FormControl('', {nonNullable: true, validators: newPassword}),
  })

  protected readonly errorOf = errorOf

  constructor(private readonly userAuthenticateService: UserAuthenticateService,
              private readonly router: Router,
              private readonly host: ElementRef<HTMLElement>) {}

  protected signUp(): void {
    if (this.saving) return
    this.failure = ''
    this.form.markAllAsTouched()
    if (this.form.invalid) {
      this.host.nativeElement.querySelector<HTMLElement>('input.ng-invalid')?.focus()
      return
    }
    const {fullname, email, password} = this.form.getRawValue()
    this.saving = true
    this.userAuthenticateService.signIn({fullname: fullname.trim(), email, password}).subscribe({
      next: () => this.router.navigate(['/login'], {state: {newAccount: email}}),
      error: (response: HttpErrorResponse) => {
        this.saving = false
        this.failure = /already exist/.test(response.error?.message)
          ? 'This email already has an account. Log in instead.'
          : reasonOf(response)
      }
    })
  }

}
