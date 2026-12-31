import {Component, ElementRef, Input, OnInit} from '@angular/core';
import {HttpErrorResponse} from "@angular/common/http";
import {FormControl} from "@angular/forms";
import {Router} from "@angular/router";
import {reasonOf} from "../../alerts/alert.interceptor";
import {AccountService, Invitation} from "../../services/account.service";
import {WebStorageService} from "../../services/web-storage.service";
import {newPassword} from "../../validation/validators";

/** Opened by the link in an invitation or after signing up, which proves the email. Whoever has it chooses their first password here */
@Component({
  selector: 'app-set-password',
  templateUrl: './set-password.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/form.css', '../../styles/auth.css', '../confirm-email/confirm-email.component.css']
})
export class SetPasswordComponent implements OnInit {

  /** From the address: ?token=... */
  @Input() public token = ''

  protected invitation : Invitation | null = null
  /** The link is of no use (any more), as opposed to a connection that failed */
  protected linkFailed = false
  protected failure = ''
  protected saving = false
  protected done = false
  protected readonly password = new FormControl('', {nonNullable: true, validators: newPassword})

  constructor(private readonly accountService: AccountService,
              private readonly webStorageService: WebStorageService,
              private readonly router: Router,
              private readonly host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.load()
  }

  protected load(): void {
    this.failure = ''
    this.accountService.findInvitation(this.token ?? '').subscribe({
      next: invitation => (this.invitation = invitation),
      error: response => this.fail(response)
    })
  }

  protected save(): void {
    if (this.saving) return
    this.failure = ''
    this.password.markAsTouched()
    if (this.password.invalid) {
      this.host.nativeElement.querySelector<HTMLElement>('#new-password')?.focus()
      return
    }
    this.saving = true
    this.accountService.acceptInvitation(this.token, this.password.value).subscribe({
      next: ({email}) => {
        // Somebody may be logged in here: the admin who sent the invitation, or a resident who used LINE until now
        if (this.webStorageService.role()) this.done = true
        else this.router.navigate(['/login'], {state: {newAccount: email}})
      },
      error: response => {
        this.saving = false
        this.fail(response)
      }
    })
  }

  private fail(response: HttpErrorResponse): void {
    this.linkFailed = /link has expired/.test(response.error?.message)
    this.failure = reasonOf(response)
  }

}
