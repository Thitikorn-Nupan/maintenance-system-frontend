import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {map, Observable} from "rxjs";
import {Invoice} from "../entities/invoice";
import {fileFrom} from "../utils/file-from";
import {environment} from "../../environments/environment.development";
import {alertOn} from "../alerts/alert.interceptor";
import {WebStorageService} from "./web-storage.service";
import {JwtResponse} from "../entities/register/jwt-response";

/** Dates as yyyy-MM-dd, so that no time zone can shift them to another day */
export type NewInvoice = {
  dateCreate: string
  invoiceDetail: {uid: number, pid: number, cid: number, cost: number, dateStart: string, dateEnd: string, description: string}
}

/** The first and last day, and the type of work. What is left out does not matter */
export type IncomeFilter = {from?: string, to?: string, pid?: number}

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

  /** Only those of the user who is logged in */
  public getMyInvoices(): Observable<Invoice[]> {
    return this.http.get<Invoice[]>(`${this.baseUrl}/selectAllMine`, {headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  /** What was billed in a period, as a file made by the backend */
  public getIncomeReport(format: 'pdf' | 'excel', filter: IncomeFilter): Observable<File> {
    return this.http.get(`${this.baseUrl}/income/${format}`, {
      params: filter,
      headers: {Authorization: `Bearer ${this.jwtResponse.token}`},
      observe: 'response',
      responseType: 'blob'
    }).pipe(map(response => fileFrom(response, format === 'pdf' ? 'income-report.pdf' : 'income-report.xlsx')));
  }

  public removeInvoice(iId: number): Observable<Boolean> {
    return this.http.delete<Boolean>(`${this.baseUrl}/deleteOne?iId=${iId}`, {context: alertOn(`Invoice ${iId} deleted`, `Invoice ${iId} not deleted`), headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }

  public addInvoice(invoice : NewInvoice): Observable<Boolean> {
    return this.http.post<Boolean>(`${this.baseUrl}/insertOne`, invoice, {context: alertOn('Invoice created', 'Invoice not created'), headers: {Authorization: `Bearer ${this.jwtResponse.token}`}});
  }
}
