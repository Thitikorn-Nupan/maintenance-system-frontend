import {Component, OnInit} from '@angular/core';
import {Problem} from "../../entities/problem";
import {ProblemService} from "../../services/problem.service";
import {WebStorageService} from "../../services/web-storage.service";
import {JwtResponse} from "../../entities/register/jwt-response";
import {User} from "../../entities/user";

@Component({
  selector: 'app-problem-and-invoice-details',
  templateUrl: './problem-and-invoice-details.component.html',
  styleUrl: './problem-and-invoice-details.component.css'
})
export class ProblemAndInvoiceDetailsComponent implements OnInit {

  protected declare user: User | null
  protected declare jwtResponse: JwtResponse;
  protected declare problems: Problem[]
  protected declare problemAndInvoiceDetails: Problem
  protected enableInvoicesDetailTable: boolean = false;

  constructor(private readonly problemService: ProblemService,
              private readonly webStorageService: WebStorageService) {}

  ngOnInit(): void {
    this.user = this.webStorageService.getUserFormToken()
    this.problemService.problemsReplaySubject.subscribe((problems: Problem[]) => {
      this.problems = problems
      this.onProblemClick(this.problems[0].pid)
    })
  }

  protected onProblemClick(pid: number) {
    this.enableInvoicesDetailTable = false
    setTimeout(() => {
      this.enableInvoicesDetailTable = true;
      this.problemService.getProblemOnInvoicesDetailAndCompany(pid).subscribe(
        (res) => (this.problemAndInvoiceDetails = res),
        (error) => (this.enableInvoicesDetailTable = false)) // case null
    }, 500)
  }

}
