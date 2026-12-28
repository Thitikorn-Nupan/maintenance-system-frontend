import {Injectable} from '@angular/core';
import {User} from "../entities/user";
import * as jwt_decode from "jwt-decode";
import {ResponseLogin} from "../entities/response-login";
import {JwtResponse} from "../entities/register/jwt-response";

export type Role = 'admin' | 'user'

// if i mark this @Injectable annotation
// i don't need to create instance on own just do on constructor as (private webStorageService : WebStorageService)
@Injectable({
  providedIn: 'root'
})
export class WebStorageService {

  public getTokenExpiry(): number | null {
    const jwtResponse = this.getSession("jwtResponse");
    if (jwtResponse) {
      const payload = jwt_decode.jwtDecode(jwtResponse.token)
      if (payload.exp) {
        return payload.exp;
      }
      return null;
    }
    else {
      return null;
    }
  }

  public getUserFormToken() : User | null{
    const jwtResponse = this.getSession("jwtResponse");
    if (jwtResponse) {
      const payload : any = jwt_decode.jwtDecode(jwtResponse.token)
      return payload['user'];
    }
    else {
      return null;
    }
  }

  /** The role of whoever is logged in; null without a session, or when it has ended */
  public role(): Role | null {
    try {
      const role = this.getUserFormToken()?.authorities
      const active = this.getTokenExpiry()! * 1000 > Date.now()
      return active && (role === 'admin' || role === 'user') ? role : null
    } catch { // not a readable token
      return null
    }
  }

  /** The first page after logging in */
  public startPage(): string {
    return this.role() === 'admin' ? '/home' : '/companies'
  }

  /** A remembered session is still there after closing the browser, until the token expires */
  public startSession(response: ResponseLogin, remember: boolean): void {
    this.endSession();
    (remember ? localStorage : sessionStorage).setItem('jwtResponse', JSON.stringify(response))
  }

  public endSession(): void {
    sessionStorage.removeItem('jwtResponse')
    localStorage.removeItem('jwtResponse')
  }

  public getLocal(key: string): any {
    const itemStorage = localStorage.getItem(key);
    try {
      return itemStorage ? JSON.parse(itemStorage) : null;
    } catch (error) {
      return null;
    }
  }

  public setLocal(key: string, value: any): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  public remove(key: string): void {
    localStorage.removeItem(key);
  }

  public clear(): void {
    localStorage.clear();
  }

  public getSession(key: string): any {
    const jwtResponse : JwtResponse = JSON.parse(sessionStorage.getItem(key) ?? localStorage.getItem(key) ?? 'null');
    if (jwtResponse) {
      return jwtResponse;
    } else {
      return null
    }
  }

  /** Logs out and returns to the login form */
  public clearSession() {
    this.endSession()
    window.location.assign('login');
  }
}
