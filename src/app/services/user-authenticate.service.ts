import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {ResponseLogin} from "../entities/response-login";
import {User} from "../entities/user";
import {environment} from "../../environments/environment.development";
import {WebStorageService} from "./web-storage.service";
import {Router} from "@angular/router";
import {JwtResponse} from "../entities/register/jwt-response";

@Injectable({
  providedIn: 'root'
})
export class UserAuthenticateService {

  private readonly baseUrl = environment.baseUrl+'/register';
  private declare jwtResponse : JwtResponse;
  constructor(private http: HttpClient,private webStorageService: WebStorageService,private router: Router) {
    this.jwtResponse = this.webStorageService.getSession('jwtResponse');

  }

  public login(user: any) {
    return this.http.post<ResponseLogin>(`${this.baseUrl}/login`, user)
  }

  public signIn(user: any) {
    return this.http.post<Boolean>(`${this.baseUrl}/signIn`, user)
  }

  public getUser(id:number) {
    return this.http.get<User>(`${this.baseUrl}/selectOne?id=${id}`, {headers: {Authorization: `Bearer ${this.jwtResponse.token}`}})
  }

  public editUser(user: any) {
    return this.http.put<User>(`${this.baseUrl}/updateOne`, user, {headers: {Authorization: `Bearer ${this.jwtResponse.token}`}})
  }
}
