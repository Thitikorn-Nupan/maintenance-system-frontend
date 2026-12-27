import {Component, OnInit} from '@angular/core';
import {Problem} from "../../entities/problem";
import {Company} from "../../entities/company";
import {InvoiceDetail} from "../../entities/invoice-detail";
import {User} from "../../entities/user";
import {ProblemService} from "../../services/problem.service";
import {WebStorageService} from "../../services/web-storage.service";
import {jobDays} from "../../utils/job-days";
import {typeIcon} from "../../utils/type-icon";

interface Job {
  pid: number
  type: string
  detail: InvoiceDetail
  days: number | null
  ongoing: boolean
}

interface CompanyJobs {
  company: Company
  jobs: Job[]
  types: string[]
  /** null when the API did not send any cost (it only does for admins) */
  totalCost: number | null
}

@Component({
  selector: 'app-problem-and-invoice-details',
  templateUrl: './problem-and-invoice-details.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/records.css', './problem-and-invoice-details.component.css']
})
export class ProblemAndInvoiceDetailsComponent implements OnInit {

  protected user: User | null = null
  protected state: 'loading' | 'ready' | 'error' = 'loading'
  protected problems: Problem[] = []
  protected totalJobs = 0
  protected companies: CompanyJobs[] = []
  protected selectedPid: number | null = null
  protected searchText = ''
  protected openedInvoiceId: number | null = null
  protected readonly openedCompanies = new Set<number>()

  private allJobs: Job[] = []

  constructor(private readonly problemService: ProblemService,
              private readonly webStorageService: WebStorageService) {}

  ngOnInit(): void {
    this.user = this.webStorageService.getUserFormToken()
    this.loadJobs()
  }

  protected loadJobs(): void {
    // After an edit the list stays on screen while it refreshes
    if (this.state !== 'ready') this.state = 'loading'
    this.problemService.getAllProblemsOnInvoicesDetailAndCompany().subscribe({
      next: problems => {
        // A type without any job comes back empty, so there is nothing to filter by
        this.problems = problems.filter(problem => problem.invoicesDetail?.length)
        this.allJobs = this.problems.flatMap(problem => problem.invoicesDetail.map(detail => this.toJob(problem, detail)))
        this.totalJobs = this.allJobs.length
        this.updateCompanies()
        this.state = 'ready'
      },
      error: () => {
        if (this.webStorageService.hasAdminSession()) this.state = 'error'
        else this.webStorageService.clearSession() // the session ended while the page was open
      }
    })
  }

  protected selectProblem(pid: number | null): void {
    this.selectedPid = pid
    this.updateCompanies()
  }

  protected readonly typeIcon = typeIcon
  protected readonly companyId = (_: number, entry: CompanyJobs): number => entry.company.cid
  protected readonly jobId = (_: number, job: Job): number => job.detail.ivId

  protected clearFilters(): void {
    this.searchText = ''
    this.selectProblem(null)
  }

  protected toggleCompany(cid: number): void {
    if (!this.openedCompanies.delete(cid)) {
      this.openedCompanies.add(cid)
    }
  }

  /** One entry per company, holding every job that matches the current filters */
  protected updateCompanies(): void {
    const search = this.searchText.trim().toLowerCase()
    const byCompany = new Map<number, CompanyJobs>()
    for (const job of this.allJobs) {
      const company = job.detail.company
      if (this.selectedPid !== null && job.pid !== this.selectedPid) continue
      if (![company.name, company.address, company.cPhone].some(text => text?.toLowerCase().includes(search))) continue
      let entry = byCompany.get(company.cid)
      if (!entry) {
        entry = {company, jobs: [], types: [], totalCost: null}
        byCompany.set(company.cid, entry)
      }
      entry.jobs.push(job)
      if (!entry.types.includes(job.type)) entry.types.push(job.type)
      if (job.detail.cost != null) entry.totalCost = (entry.totalCost ?? 0) + job.detail.cost
    }
    this.companies = [...byCompany.values()]
    this.companies.forEach(entry => entry.jobs.sort(this.latestFirst))
    this.companies.sort((a, b) => this.latestFirst(a.jobs[0], b.jobs[0]))
  }

  // The API sends dates as yyyy-MM-dd text, which sorts and compares correctly as is
  private readonly latestFirst = (a: Job, b: Job): number =>
    String(b.detail.dateStart ?? '').localeCompare(String(a.detail.dateStart ?? ''))

  private toJob(problem: Problem, detail: InvoiceDetail): Job {
    const {dateStart, dateEnd} = detail
    const now = new Date()
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    return {
      pid: problem.pid,
      type: problem.type,
      detail,
      days: jobDays(dateStart, dateEnd),
      ongoing: !!dateStart && String(dateStart) <= today && (!dateEnd || String(dateEnd) >= today)
    }
  }

}
