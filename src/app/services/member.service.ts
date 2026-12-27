import { Injectable } from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {Member} from "../entities/member";
import {environment} from "../../environments/environment.development";
import {alertOn} from "../alerts/alert.interceptor";
import {WebStorageService} from "./web-storage.service";
import {JwtResponse} from "../entities/register/jwt-response";

@Injectable({
  providedIn: 'root'
})
export class MemberService {

  private readonly baseUrl = environment.baseUrl+'/member';
  private declare jwtResponse : JwtResponse;

  constructor(private http: HttpClient, private webStorageService: WebStorageService) {
    this.jwtResponse = this.webStorageService.getSession('jwtResponse');
  }

  public addMember(member : Member): Observable<Boolean> {
    return this.http.post<Boolean>(`${this.baseUrl}/insertOne`,member,{headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public getAllMembers(): Observable<Member[]> {
    return this.http.get<Member[]>(`${this.baseUrl}/selectAll`,{headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public getAllMembersId(): Observable<number[]> {
    return this.http.get<number[]>(`${this.baseUrl}/selectAllOnlyMid`,{headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public getMember(mid : number): Observable<Member> {
    return this.http.get<Member>(`${this.baseUrl}/selectOne?mid=${mid}`,{headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public editMember(member : Member): Observable<Boolean> {
    return this.http.put<Boolean>(`${this.baseUrl}/updateOne`,member,{context: alertOn(`Changes to ${member.fullname} saved`, 'Changes not saved'), headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public removeMember(mid : number): Observable<Boolean> {
    return this.http.delete<Boolean>(`${this.baseUrl}/deleteOne?mid=${mid}`,{headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

}
