import { Injectable } from '@angular/core';
import {HttpClient, HttpResponse} from "@angular/common/http";
import {ReplaySubject} from "rxjs";
import {Problem} from "../entities/problem";
import {environment} from "../../environments/environment.development";

@Injectable({
  providedIn: 'root'
})
export class ProblemService {

  private readonly baseUrl = environment.baseUrl+'/problem';

  public problemsReplaySubject : ReplaySubject<Problem[]>;

  constructor(private http: HttpClient) {
    this.problemsReplaySubject = new ReplaySubject<Problem[]>();
    http.get<Problem[]>(`${this.baseUrl}/selectAll`).subscribe((res: Problem[]) => {
      this.problemsReplaySubject.next(res)
    })
  }

  public getProblemOnInvoicesDetailAndCompany(pid: number) {
    return this.http.get<Problem>(`${this.baseUrl}/selectOneIncludeInvoicesDetailAndCompany?pid=${pid}`)
  }

}
