import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable, tap} from "rxjs";
import {environment} from "../../environments/environment.development";
import {WebStorageService} from "./web-storage.service";

export type SocialProvider = 'line' | 'google'

export const SOCIAL_PROVIDERS : readonly SocialProvider[] = ['line', 'google']

export const titleOf = (provider: SocialProvider): string => provider === 'line' ? 'LINE' : 'Google'

/** What the backend needs to ask LINE or Google who came back */
export interface SocialCode {
  readonly provider : SocialProvider
  readonly code : string
  readonly nonce : string
  readonly codeVerifier : string
}

/** The token of the session, or a ticket when nobody has this LINE or Google account yet */
export interface SocialResult {
  readonly token : string | null
  readonly ticket : string | null
  readonly provider : SocialProvider | null
  readonly fullname : string | null
  /** Proved by LINE or Google */
  readonly email : string | null
  /** Still has to be confirmed with a code */
  readonly suggestedEmail : string | null
  /** The address of their profile picture */
  readonly picture : string | null
}

/** Why somebody goes to LINE or Google: to log in, or to connect it to the account they are logged in with */
type Purpose = 'login' | 'connect'

/** What this browser keeps while somebody is at LINE or Google */
export interface SocialTrip {
  readonly provider : SocialProvider
  readonly purpose : Purpose
  readonly remember : boolean
  readonly state : string
  readonly nonce : string
  readonly codeVerifier : string
  readonly until : number
}

const TRIP = 'socialLogin'
const TRIP_MINUTES = 15

/**
 * Logging in with LINE or Google: start() goes there, and they send people back to /auth/line/callback with a code.
 * The trip is in localStorage and not in sessionStorage, because the LINE app on a phone may come back in another tab
 */
@Injectable({
  providedIn: 'root'
})
export class SocialLoginService {

  private readonly baseUrl = environment.baseUrl + '/register'

  constructor(private readonly http: HttpClient, private readonly webStorageService: WebStorageService) {}

  /** Leaves this site when it succeeds */
  public start(provider: SocialProvider, purpose: Purpose, remember = false): Observable<unknown> {
    return this.http.post<{url: string, state: string, nonce: string, codeVerifier: string}>(`${this.baseUrl}/social/start`, {provider})
      .pipe(tap(({url, state, nonce, codeVerifier}) => {
        const trip : SocialTrip = {provider, purpose, remember, state, nonce, codeVerifier, until: Date.now() + TRIP_MINUTES * 60_000}
        this.webStorageService.setLocal(TRIP, trip)
        window.location.assign(url)
      }))
  }

  /** The trip that somebody came back from, or null when it was not started here. It counts only once */
  public finishTrip(state: string | undefined): SocialTrip | null {
    const trip : SocialTrip | null = this.webStorageService.getLocal(TRIP)
    if (!trip || trip.state !== state) return null
    this.webStorageService.remove(TRIP)
    return trip.until > Date.now() ? trip : null
  }

  public login(code: SocialCode): Observable<SocialResult> {
    return this.http.post<SocialResult>(`${this.baseUrl}/social/login`, code)
  }

  /** Makes a new account with the email that LINE or Google proved */
  public signUp(ticket: string, fullname: string): Observable<SocialResult> {
    return this.http.post<SocialResult>(`${this.baseUrl}/social/signUp`, {ticket, fullname})
  }

  /** Sends a code to an email that they did not prove */
  public sendCode(ticket: string, fullname: string, email: string): Observable<boolean> {
    return this.http.post<boolean>(`${this.baseUrl}/social/email`, {ticket, fullname, email})
  }

  /** Makes a new account, or connects the one that already has this email */
  public confirmCode(ticket: string, code: string): Observable<SocialResult> {
    return this.http.post<SocialResult>(`${this.baseUrl}/social/confirm`, {ticket, code})
  }

}
