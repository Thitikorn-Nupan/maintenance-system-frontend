import { Injectable } from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {defaultIfEmpty, forkJoin, Observable, ReplaySubject, switchMap} from "rxjs";
import {Problem} from "../entities/problem";
import {environment} from "../../environments/environment.development";
import {WebStorageService} from "./web-storage.service";

@Injectable({
  providedIn: 'root'
})
export class ProblemService {

  private readonly baseUrl = environment.baseUrl+'/problem';

  public problemsReplaySubject : ReplaySubject<Problem[]>;

  constructor(private http: HttpClient, private webStorageService: WebStorageService) {
    this.problemsReplaySubject = new ReplaySubject<Problem[]>();
    this.getAllProblems().subscribe((res: Problem[]) => {
      this.problemsReplaySubject.next(res)
    })
  }

  private getAllProblems(): Observable<Problem[]> {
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
