import { Injectable } from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {User} from "../entities/user";
import {environment} from "../../environments/environment.development";
import {alertOn} from "../alerts/alert.interceptor";
import {WebStorageService} from "./web-storage.service";
import {JwtResponse} from "../entities/register/jwt-response";

/** The API never sends a password. Sending one sets it, for somebody who has a login; null keeps the current one */
export type UserWithPassword = Omit<User, 'authorities' | 'birthday' | 'pendingEmail' | 'linkWorksUntil'> & {birthday: string | null, password: string | null}

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private readonly baseUrl = environment.baseUrl+'/user';
  private declare jwtResponse : JwtResponse;

  constructor(private http: HttpClient, private webStorageService: WebStorageService) {
    this.jwtResponse = this.webStorageService.getSession('jwtResponse');
  }

  public getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}/selectAll`,{headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public addUser(user : Omit<UserWithPassword, 'id'>): Observable<Boolean> {
    return this.http.post<Boolean>(`${this.baseUrl}/insertOne`,user,{context: alertOn(user.email ? `${user.fullname} added. Invitation sent to ${user.email}` : `${user.fullname} added`, 'User not added'), headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  /** With sendsLink the alert also tells that a link went to the new email */
  public editUser(user : UserWithPassword, sendsLink : boolean): Observable<Boolean> {
    return this.http.put<Boolean>(`${this.baseUrl}/updateOne`,user,{context: alertOn(`Changes to ${user.fullname} saved${sendsLink ? `. Link sent to ${user.email}` : ''}`, 'Changes not saved'), headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  /** For an email that is not confirmed yet */
  public resendLink(id : number, email : string): Observable<Boolean> {
    return this.http.post<Boolean>(`${this.baseUrl}/resendLink?id=${id}`,null,{context: alertOn(`Link sent to ${email}`, 'Link not sent'), headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public removeUser({id, fullname} : User): Observable<Boolean> {
    return this.http.delete<Boolean>(`${this.baseUrl}/deleteOne?id=${id}`,{context: alertOn(`${fullname} deleted`, `${fullname} not deleted`), headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

}
