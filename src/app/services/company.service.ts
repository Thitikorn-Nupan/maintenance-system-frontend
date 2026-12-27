import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {Company} from "../entities/company";
import {environment} from "../../environments/environment.development";
import {JwtResponse} from "../entities/register/jwt-response";
import {WebStorageService} from "./web-storage.service";

@Injectable({
  providedIn: 'root'
})
export class CompanyService {
  private readonly baseUrl = environment.baseUrl+'/company';
  private declare jwtResponse : JwtResponse;

  constructor(private http: HttpClient, private webStorageService: WebStorageService) {
    this.jwtResponse = this.webStorageService.getSession('jwtResponse');
  }

  public getAllCompanies(): Observable<Company[]> {
    return this.http.get<Company[]>(`${this.baseUrl}/selectAll`, {headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public getAllCompaniesWaitMove(token: string): Observable<Company[]> {
    return this.http.get<Company[]>(`${this.baseUrl}/company/reads`, {headers: {Authorization: `Bearer ${token}`}});
  }


  public addCompany(company: Company) {
    return this.http.post<Boolean>(`${this.baseUrl}/insertOne`, company, {headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public editCompany(company: Company): Observable<Boolean> {
    return this.http.put<Boolean>(`${this.baseUrl}/updateOne`, company, {headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public getCompany(mid: number): Observable<Company> {
    return this.http.get<Company>(`${this.baseUrl}/selectOne?cid=${mid}`, {headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public getAllCompaniesId(): Observable<number[]> {
    return this.http.get<number[]>(`${this.baseUrl}/selectAllOnlyCid`, {headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public removeCompany(cid: number): Observable<Boolean> {
    return this.http.delete<Boolean>(`${this.baseUrl}/deleteOne?cid=${cid}`, {headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

}
