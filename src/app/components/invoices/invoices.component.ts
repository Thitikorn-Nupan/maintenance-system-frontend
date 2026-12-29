import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {ActivatedRoute, Router} from "@angular/router";
import {Invoice} from "../../entities/invoice";
import {Problem} from "../../entities/problem";
import {InvoiceService} from "../../services/invoice.service";
import {WebStorageService} from "../../services/web-storage.service";
import {countTypes, TypeCount} from "../../utils/count-types";
import {matchesSearch} from "../../utils/matches-search";
import {pageOf} from "../../utils/page-of";
import {typeIcon} from "../../utils/type-icon";

/** Where an admin bills residents for maintenance work and looks up what was billed */
@Component({
  selector: 'app-invoices',
  templateUrl: './invoices.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/table.css', '../../styles/list.css', './invoices.component.css']
})
export class InvoicesComponent implements OnInit {

  protected invoices : Invoice[] | null = null
  protected loadFailed = false
  protected searchText = ''
  protected page = 1
  protected readonly pageOf = pageOf
  protected types : TypeCount[] = []
  protected selectedType : string | null = null
  protected formOpen = false
  protected reportOpen = false
  /** The invoice detail shown in the dialog; null while it is closed */
  protected openedIvId : number | null = null
  /** The invoice that was just created, which stands out in the table */
  protected newId : number | null = null
  protected invoiceToDelete : Invoice | null = null
  protected readonly typeIcon = typeIcon
  protected readonly invoiceId = (_ : number, invoice : Invoice) : number => invoice.iId
  private readonly destroyRef = inject(DestroyRef)

  constructor(private readonly router: Router,
              private readonly route: ActivatedRoute,
              private readonly invoiceService: InvoiceService,
              private readonly webStorageService: WebStorageService) {}

  ngOnInit(): void {
    this.loadInvoices()
    // "New invoice" in the menu links to /invoices?form=new
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      if (params.get('form') === 'new') this.formOpen = true
    })
  }

  protected loadInvoices(afterCreate = false): void {
    this.loadFailed = false
    this.invoiceService.getAllInvoices().subscribe({
      next: invoices => {
        this.invoices = invoices
        this.types = countTypes(invoices.map(invoice => invoice.invoiceDetail.problem))
        // The last invoice of the selected type may just have been deleted
        if (!this.types.some(type => type.name === this.selectedType)) this.selectedType = null
        if (afterCreate) {
          this.clearFilters()
          this.newId = Math.max(...invoices.map(invoice => invoice.iId))
        }
      },
      error: () => {
        if (this.webStorageService.role()) this.loadFailed = true
        else this.webStorageService.clearSession() // the session ended while the page was open
      }
    })
  }

  protected closeForm(): void {
    this.formOpen = false
    if (this.route.snapshot.queryParamMap.has('form')) {
      this.router.navigate([], {relativeTo: this.route, replaceUrl: true}) // so that a reload does not open the form again
    }
  }

  protected get visibleInvoices(): Invoice[] {
    return this.invoices!.filter(({iId, invoiceDetail: {problem, user, company}}) =>
      (this.selectedType === null || problem.type === this.selectedType)
      && matchesSearch(this.searchText, [String(iId), user.fullname, user.roomNumber, company.name]))
  }

  protected get problems(): Problem[] {
    return this.invoices!.map(invoice => invoice.invoiceDetail.problem)
  }

  protected totalOf(invoices: Invoice[]): number {
    return invoices.reduce((sum, invoice) => sum + (invoice.invoiceDetail.cost ?? 0), 0)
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
    const {iId} = this.invoiceToDelete!
    this.invoiceToDelete = null
    this.invoiceService.removeInvoice(iId).subscribe({
      next: () => this.loadInvoices(),
      error: () => {} // the alert tells what went wrong
    })
  }

}
