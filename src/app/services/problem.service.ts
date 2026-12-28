import { Injectable } from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {defaultIfEmpty, forkJoin, Observable, switchMap} from "rxjs";
import {Problem} from "../entities/problem";
import {environment} from "../../environments/environment.development";
import {WebStorageService} from "./web-storage.service";

@Injectable({
  providedIn: 'root'
})
export class ProblemService {

  private readonly baseUrl = environment.baseUrl+'/problem';

  constructor(private http: HttpClient, private webStorageService: WebStorageService) {}

  /** The types of work */
  public getAllProblems(): Observable<Problem[]> {
    return this.http.get<Problem[]>(`${this.baseUrl}/selectAll`, {headers: this.headers})
  }

  private get headers(): {Authorization: string} {
    return {Authorization: `Bearer ${this.webStorageService.getSession('jwtResponse')?.token}`}
  }

  /** Every problem type together with its jobs and the company that did each job */
  public getAllProblemsOnInvoicesDetailAndCompany(): Observable<Problem[]> {
    return this.getAllProblems().pipe(
      switchMap(problems => forkJoin(problems.map(problem => this.getProblemOnInvoicesDetailAndCompany(problem.pid)))),
      defaultIfEmpty([])
    )
  }

  public getProblemOnInvoicesDetailAndCompany(pid: number): Observable<Problem> {
    return this.http.get<Problem>(`${this.baseUrl}/selectOneIncludeInvoicesDetailAndCompany?pid=${pid}`, {headers: this.headers})
  }

}
