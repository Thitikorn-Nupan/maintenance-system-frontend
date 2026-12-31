import {Injectable, signal} from '@angular/core';
import {HttpClient, HttpContext} from "@angular/common/http";
import {Observable, tap} from "rxjs";
import {alertOn} from "../alerts/alert.interceptor";
import {User} from "../entities/user";
import {environment} from "../../environments/environment.development";
import {SocialCode, SocialProvider, titleOf} from "./social-login.service";
import {WebStorageService} from "./web-storage.service";

export interface Account {
  readonly user : User
  /** The profile photo as a data url */
  readonly photo : string | null
  /** The new email that still has to be confirmed */
  readonly pendingEmail : string | null
  /** When the email may be changed again, or null when it may be changed now */
  readonly emailLockedUntil : string | null
  /** Somebody who only uses LINE or Google has none */
  readonly hasPassword : boolean
  /** What else they log in with */
  readonly socials : SocialProvider[]
}

export type Invitation = {fullname: string, email: string}

export type AccountDetails = {fullname: string, phone: string | null, birthday: string | null, gender: string | null}

/** The account of whoever is logged in. The token only knows the name and email from when they logged in; this is what they are now */
@Injectable({
  providedIn: 'root'
})
export class AccountService {

  /** null until it is loaded. Every change below also updates it */
  public readonly account = signal<Account | null>(null)
  private readonly baseUrl = environment.baseUrl + '/account'

  constructor(private readonly http: HttpClient, private readonly webStorageService: WebStorageService) {}

  public load(): Observable<Account> {
    return this.request('GET', '')
  }

  public saveDetails(details: AccountDetails): Observable<Account> {
    return this.request('PUT', '/details', alertOn('Details saved', 'Details not saved'), details)
  }

  public changePassword(current: string, next: string): Observable<Account> {
    return this.request('PUT', '/password', alertOn('Password changed', 'Password not changed'), {current, next})
  }

  public savePhoto(jpeg: Blob): Observable<Account> {
    return this.request('PUT', '/photo', alertOn('Photo saved', 'Photo not saved'), jpeg)
  }

  public removePhoto(): Observable<Account> {
    return this.request('DELETE', '/photo', alertOn('Photo removed', 'Photo not removed'))
  }

  /** Sends a link to the new email. The email changes when that link is opened */
  public requestEmailChange(email: string, password: string): Observable<Account> {
    return this.request('POST', '/email', alertOn(`Confirmation sent to ${email}`, 'Confirmation not sent'), {email, password})
  }

  public resendEmailChange(email: string): Observable<Account> {
    return this.request('POST', '/email/resend', alertOn(`Confirmation sent to ${email}`, 'Confirmation not sent'))
  }

  public cancelEmailChange(): Observable<Account> {
    return this.request('DELETE', '/email', alertOn('Email change cancelled', 'Email change not cancelled'))
  }

  /** Connects the LINE or Google account that somebody just logged in to */
  public connectSocial(code: SocialCode): Observable<Account> {
    const title = titleOf(code.provider)
    return this.request('POST', '/social', alertOn(`${title} connected`, `${title} not connected`), code)
  }

  public disconnectSocial(provider: SocialProvider): Observable<Account> {
    const title = titleOf(provider)
    return this.request('DELETE', `/social?provider=${provider}`, alertOn(`${title} disconnected`, `${title} not disconnected`))
  }

  /** Takes the token from the email and answers with the new email. Works without being logged in */
  public confirmEmailChange(token: string): Observable<{email: string}> {
    return this.http.post<{email: string}>(`${this.baseUrl}/email/confirm`, {token})
  }

  /** Who an invitation is for. Works without being logged in, like the next one */
  public findInvitation(token: string): Observable<Invitation> {
    return this.http.post<Invitation>(`${this.baseUrl}/invitation`, {token})
  }

  /** Confirms the email of the invitation and sets the first password */
  public acceptInvitation(token: string, password: string): Observable<{email: string}> {
    return this.http.post<{email: string}>(`${this.baseUrl}/invitation/accept`, {token, password})
  }

  private request(method: string, path: string, context?: HttpContext, body?: unknown): Observable<Account> {
    return this.http.request<Account>(method, this.baseUrl + path, {
      body, context, headers: {Authorization: `Bearer ${this.webStorageService.getSession('jwtResponse')?.token}`}
    }).pipe(tap(account => {
      this.account.set(account)
      // The login form fills in the remembered email, which may have changed
      if (account.user.email && this.webStorageService.getLocal('loginEmail')) this.webStorageService.setLocal('loginEmail', account.user.email)
    }))
  }

}
