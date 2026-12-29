import {Injectable, signal} from '@angular/core';
import {HttpClient, HttpContext} from "@angular/common/http";
import {Observable, tap} from "rxjs";
import {alertOn} from "../alerts/alert.interceptor";
import {User} from "../entities/user";
import {environment} from "../../environments/environment.development";
import {WebStorageService} from "./web-storage.service";

export interface Account {
  readonly user : User
  /** The profile photo as a data url */
  readonly photo : string | null
  /** The new email that still has to be confirmed */
  readonly pendingEmail : string | null
  /** When the email may be changed again, or null when it may be changed now */
  readonly emailLockedUntil : string | null
}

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

  /** Takes the token from the email and answers with the new email. Works without being logged in */
  public confirmEmailChange(token: string): Observable<{email: string}> {
    return this.http.post<{email: string}>(`${this.baseUrl}/email/confirm`, {token})
  }

  private request(method: string, path: string, context?: HttpContext, body?: unknown): Observable<Account> {
    return this.http.request<Account>(method, this.baseUrl + path, {
      body, context, headers: {Authorization: `Bearer ${this.webStorageService.getSession('jwtResponse')?.token}`}
    }).pipe(tap(account => {
      this.account.set(account)
      // The login form fills in the remembered email, which may have changed
      if (this.webStorageService.getLocal('loginEmail')) this.webStorageService.setLocal('loginEmail', account.user.email)
    }))
  }

}
