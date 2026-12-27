import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {InvoiceDetail} from "../entities/invoice-detail";
import {environment} from "../../environments/environment.development";
import {WebStorageService} from "./web-storage.service";
import {JwtResponse} from "../entities/register/jwt-response";

@Injectable({
  providedIn: 'root'
})
export class InvoiceDetailService {
  private readonly baseUrl = environment.baseUrl+'/invoiceDetail';
  private declare jwtResponse : JwtResponse;

  constructor(private http: HttpClient, private webStorageService: WebStorageService) {
    this.jwtResponse = this.webStorageService.getSession('jwtResponse');
  }
  public getInvoiceDetail(idId: number): Observable<InvoiceDetail> {
    return this.http.get<InvoiceDetail>(`${this.baseUrl}/selectOneIncludeProblemAndCompanyAndMember?ivId=${idId}`, {headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public editInvoiceDetail(invoiceDetail: InvoiceDetail): Observable<Boolean> {
    return this.http.put<Boolean>(`${this.baseUrl}/updateOne?ivId=${invoiceDetail.ivId}`, invoiceDetail, {headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }
}
