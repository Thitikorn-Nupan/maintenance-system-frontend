import {Component, ElementRef} from '@angular/core';
import {FormControl} from "@angular/forms";
import {email, errorOf} from "../../validation/validators";

/**
 * Asks for the email of a forgotten password. The backend can not send email yet, so for now the form only says that.
 * Once it can, send() is the place for the request.
 */
@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/form.css', '../../styles/auth.css']
})
export class ForgotPasswordComponent {

  protected unavailable = false
  protected readonly email = new FormControl('', {nonNullable: true, validators: email})
  protected readonly errorOf = errorOf

  constructor(private readonly host: ElementRef<HTMLElement>) {}

  protected send(): void {
    this.email.markAsTouched()
    this.unavailable = this.email.valid
    if (this.email.invalid) this.host.nativeElement.querySelector<HTMLElement>('#forgot-email')?.focus()
  }

}
