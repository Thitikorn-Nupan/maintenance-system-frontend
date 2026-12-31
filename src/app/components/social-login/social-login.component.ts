import {Component, HostListener, Input} from '@angular/core';
import {reasonOf} from "../../alerts/alert.interceptor";
import {SOCIAL_PROVIDERS, SocialLoginService, SocialProvider, titleOf} from "../../services/social-login.service";

/** Buttons to log in or sign up with LINE or Google. Both do the same: somebody new is asked for a name afterwards */
@Component({
  selector: 'ms-social-login',
  templateUrl: './social-login.component.html',
  styleUrls: ['../../styles/page.css', './social-login.component.css']
})
export class SocialLoginComponent {

  @Input({required: true}) public verb! : 'Log in' | 'Sign up'
  /** Whether the session stays after closing the browser */
  @Input() public remember = false

  protected readonly providers = SOCIAL_PROVIDERS
  protected readonly titleOf = titleOf
  /** Which one is being opened */
  protected leaving : SocialProvider | null = null
  protected notice = ''

  constructor(private readonly socialLoginService: SocialLoginService) {}

  protected choose(provider: SocialProvider): void {
    this.leaving = provider
    this.notice = ''
    this.socialLoginService.start(provider, 'login', this.remember).subscribe({
      error: response => {
        this.leaving = null
        this.notice = reasonOf(response)
      }
    })
  }

  /** The back button of the browser may show the page as it was left */
  @HostListener('window:pageshow', ['$event.persisted'])
  protected onReturn(persisted: boolean): void {
    if (!persisted) return
    this.leaving = null
    this.notice = ''
  }

}
