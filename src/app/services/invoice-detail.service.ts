import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {map, Observable} from "rxjs";
import {InvoiceDetail} from "../entities/invoice-detail";
import {environment} from "../../environments/environment.development";
import {alertOn} from "../alerts/alert.interceptor";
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

  /** The invoice as a PDF file made by the backend, named the way the backend named it */
  public getInvoicePdf(ivId: number): Observable<File> {
    return this.http.get(`${this.baseUrl}/pdf?ivId=${ivId}`, {
      headers: {Authorization: `Bearer ${this.jwtResponse.token}`},
      observe: 'response',
      responseType: 'blob'
    }).pipe(map(response => {
      const name = /filename="([^"]+)"/.exec(response.headers.get('Content-Disposition') ?? '')?.[1]
      return new File([response.body!], name ?? 'invoice.pdf', {type: 'application/pdf'})
    }));
  }

  public editInvoiceDetail(invoiceDetail: InvoiceDetail): Observable<Boolean> {
    return this.http.put<Boolean>(`${this.baseUrl}/updateOne?ivId=${invoiceDetail.ivId}`, invoiceDetail, {context: alertOn(`Invoice for job ${invoiceDetail.ivId} saved`, 'Invoice not saved'), headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }
}
