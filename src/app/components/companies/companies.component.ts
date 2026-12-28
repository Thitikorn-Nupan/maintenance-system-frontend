import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {ActivatedRoute, Router} from "@angular/router";
import {Company} from "../../entities/company";
import {CompanyService} from "../../services/company.service";
import {WebStorageService} from "../../services/web-storage.service";
import {matchesSearch} from "../../utils/matches-search";
import {pageOf} from "../../utils/page-of";
import {countTypes, TypeCount} from "../../utils/count-types";
import {typeIcon} from "../../utils/type-icon";

/** The companies and the types of work they do. A resident may look, an admin may also change them */
@Component({
  selector: 'app-companies',
  templateUrl: './companies.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/table.css', '../../styles/list.css', './companies.component.css']
})
export class CompaniesComponent implements OnInit {

  protected readonly isAdmin = this.webStorageService.role() === 'admin'
  protected companies : Company[] | null = null
  protected loadFailed = false
  protected searchText = ''
  protected page = 1
  protected readonly pageOf = pageOf
  protected types : TypeCount[] = []
  protected selectedType : string | null = null
  /** The company that was just added, which stands out in the table */
  protected newId : number | null = null
  protected companyToDelete : Company | null = null
  protected formOpen = false
  /** The company in the open form; null while adding a new one */
  protected editedCompany : Company | null = null
  protected readonly typeIcon = typeIcon
  protected readonly companyId = (_ : number, company : Company) : number => company.cid
  private readonly destroyRef = inject(DestroyRef)

  constructor(private readonly router: Router,
              private readonly route: ActivatedRoute,
              private readonly companyService: CompanyService,
              private readonly webStorageService: WebStorageService) {}

  ngOnInit(): void {
    this.loadCompanies()
    // "New company" in the menu links to /companies?form=new
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      if (params.get('form') === 'new' && this.isAdmin) this.openForm(null)
    })
  }

  protected openForm(company: Company | null): void {
    this.editedCompany = company
    this.formOpen = true
  }

  protected closeForm(): void {
    this.formOpen = false
    if (this.route.snapshot.queryParamMap.has('form')) {
      this.router.navigate([], {relativeTo: this.route, replaceUrl: true}) // so that a reload does not open the form again
    }
  }

  protected loadCompanies(afterCreate = false): void {
    this.loadFailed = false
    this.companyService.getAllCompanies().subscribe({
      next: companies => {
        this.companies = companies
        this.types = countTypes(companies.flatMap(company => company.problems))
        if (!this.types.some(type => type.name === this.selectedType)) this.selectedType = null
        if (afterCreate) {
          this.clearFilters()
          this.newId = Math.max(...companies.map(company => company.cid))
        }
      },
      error: () => {
        if (this.webStorageService.role()) this.loadFailed = true
        else this.webStorageService.clearSession() // the session ended while the page was open
      }
    })
  }

  protected get visibleCompanies(): Company[] {
    return this.companies!.filter(company =>
      (this.selectedType === null || company.problems.some(problem => problem.type === this.selectedType))
      && matchesSearch(this.searchText, [company.name, company.address, company.cPhone]))
  }

  protected selectType(name: string | null): void {
    this.selectedType = name
    this.page = 1
  }

  protected clearFilters(): void {
    this.searchText = ''
    this.page = 1
    this.selectedType = null
  }

  protected confirmDelete(): void {
    const company = this.companyToDelete!
    this.companyToDelete = null
    this.companyService.removeCompany(company).subscribe({
      next: () => this.loadCompanies(),
      error: () => {} // the alert tells what went wrong
    })
  }

}
