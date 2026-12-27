import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {Invoice} from "../entities/invoice";
import {environment} from "../../environments/environment.development";
import {WebStorageService} from "./web-storage.service";
import {JwtResponse} from "../entities/register/jwt-response";

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
  private readonly baseUrl = environment.baseUrl+'/invoice';
  private declare jwtResponse : JwtResponse;

  constructor(private http: HttpClient, private webStorageService: WebStorageService) {
    this.jwtResponse = this.webStorageService.getSession('jwtResponse');
  }
  public getAllInvoices(): Observable<Invoice[]> {
    return this.http.get<Invoice[]>(`${this.baseUrl}/selectAllIncludeInvoicesDetailAndProblemAndCompanyAndMember`, {headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public removeInvoice(iId: number): Observable<Boolean> {
    return this.http.delete<Boolean>(`${this.baseUrl}/deleteOne?iId=${iId}`, {headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public addInvoice(invoice : Invoice): Observable<Boolean> {
    return this.http.post<Boolean>(`${this.baseUrl}/insertOne`, invoice ,{headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }
}
