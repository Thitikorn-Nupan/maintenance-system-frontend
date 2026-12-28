import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {Company} from "../entities/company";
import {alertOn} from "../alerts/alert.interceptor";
import {environment} from "../../environments/environment.development";
import {JwtResponse} from "../entities/register/jwt-response";
import {WebStorageService} from "./web-storage.service";

/** The types of work are saved by their id only */
export type CompanyToSave = Omit<Company, 'problems'> & {problems: {pid: number}[]}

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

  public addCompany(company: Omit<CompanyToSave, 'cid'>): Observable<Boolean> {
    return this.http.post<Boolean>(`${this.baseUrl}/insertOne`, company, {context: alertOn(`${company.name} added`, 'Company not added'), headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public editCompany(company: CompanyToSave): Observable<Boolean> {
    return this.http.put<Boolean>(`${this.baseUrl}/updateOne`, company, {context: alertOn(`Changes to ${company.name} saved`, 'Changes not saved'), headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public removeCompany({cid, name}: Company): Observable<Boolean> {
    return this.http.delete<Boolean>(`${this.baseUrl}/deleteOne?cid=${cid}`, {context: alertOn(`${name} deleted`, `${name} not deleted`), headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

}
