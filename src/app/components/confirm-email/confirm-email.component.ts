import {Component, Input} from '@angular/core';
import {HttpErrorResponse} from "@angular/common/http";
import {reasonOf} from "../../alerts/alert.interceptor";
import {AccountService} from "../../services/account.service";
import {WebStorageService} from "../../services/web-storage.service";

/**
 * Opened by the link in the email that confirms a new address. It waits for the button,
 * because mail programs open links by themselves to check them
 */
@Component({
  selector: 'app-confirm-email',
  templateUrl: './confirm-email.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/auth.css', './confirm-email.component.css']
})
export class ConfirmEmailComponent {

  /** From the address: ?token=... */
  @Input() public token = ''

  protected confirming = false
  protected newEmail = ''
  protected failure = ''
  protected readonly loggedIn = this.webStorageService.role() !== null

  constructor(private readonly accountService: AccountService,
              private readonly webStorageService: WebStorageService) {}

  protected confirm(): void {
    if (this.confirming) return
    this.confirming = true
    this.failure = ''
    this.accountService.confirmEmailChange(this.token).subscribe({
      next: ({email}) => (this.newEmail = email),
      error: (response: HttpErrorResponse) => {
        this.confirming = false
        this.failure = reasonOf(response)
      }
    })
  }

}
