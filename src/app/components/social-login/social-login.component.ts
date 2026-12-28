import {Component, Input} from '@angular/core';

type Provider = 'Google' | 'Facebook'

/**
 * Buttons to log in or sign up with a social account. The backend has no such login yet, so for now they only say that.
 * To connect one: register the app with the provider, add the login to the backend, and start it in choose().
 */
@Component({
  selector: 'ms-social-login',
  templateUrl: './social-login.component.html',
  styleUrls: ['../../styles/page.css', './social-login.component.css']
})
export class SocialLoginComponent {

  @Input({required: true}) public verb! : 'Log in' | 'Sign up'

  protected notice = ''

  protected choose(provider: Provider): void {
    this.notice = `${this.verb} with ${provider} is not available yet. Use your email and password.`
  }

}
