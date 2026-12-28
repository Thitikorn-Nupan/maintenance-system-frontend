import { Injectable } from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {User} from "../entities/user";
import {environment} from "../../environments/environment.development";
import {alertOn} from "../alerts/alert.interceptor";
import {WebStorageService} from "./web-storage.service";
import {JwtResponse} from "../entities/register/jwt-response";

/** The API never sends a password. Sending one sets it; while editing, null keeps the current one */
export type UserWithPassword = Omit<User, 'authorities' | 'birthday'> & {birthday: string | null, password: string | null}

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
    return this.http.post<Boolean>(`${this.baseUrl}/insertOne`,user,{context: alertOn(`${user.fullname} added`, 'User not added'), headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public editUser(user : UserWithPassword): Observable<Boolean> {
    return this.http.put<Boolean>(`${this.baseUrl}/updateOne`,user,{context: alertOn(`Changes to ${user.fullname} saved`, 'Changes not saved'), headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public removeUser({id, fullname} : User): Observable<Boolean> {
    return this.http.delete<Boolean>(`${this.baseUrl}/deleteOne?id=${id}`,{context: alertOn(`${fullname} deleted`, `${fullname} not deleted`), headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

}
