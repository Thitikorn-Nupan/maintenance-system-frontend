import {Component, OnInit} from '@angular/core';
import {Router} from "@angular/router";
import {Invoice} from "../../entities/invoice";
import {InvoiceService} from "../../services/invoice.service";
import {User} from "../../entities/user";
import {WebStorageService} from "../../services/web-storage.service";
import {matchesSearch} from "../../utils/matches-search";
import {typeIcon} from "../../utils/type-icon";

@Component({
  selector: 'app-invoices',
  templateUrl: './invoices.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/records.css', './invoices.component.css']
})
export class InvoicesComponent implements OnInit {

  protected declare user : User | null
  protected declare invoices : Invoice[]
  protected searchText : string = ''
  protected invoiceToDelete : Invoice | null = null
  protected openedDialog : {ivId: number, mode: 'edit' | 'pdf'} | null = null
  protected types : { name: string, count: number }[] = []
  protected selectedType : string | null = null
  protected readonly openedInvoices = new Set<number>()
  protected readonly typeIcon = typeIcon
  protected readonly invoiceId = (_ : number, invoice : Invoice) : number => invoice.iId

  // ** Popup
  protected iconMode : 'WARN' | 'ERROR' | 'SUCCESS' = 'WARN';
  public visible : boolean = false;
  protected headerTitle : string = 'Login Failed';
  protected body! : string;

  constructor(private readonly router: Router,
              private readonly invoiceService: InvoiceService,
              private readonly webStorageService: WebStorageService) {}

  ngOnInit(): void {
    if (this.webStorageService.getUserFormToken() === null) { // case user still logged in
      this.visible = true
      this.headerTitle = 'Warning Authentication';
      this.iconMode = 'WARN'
      this.body = 'You are not allow here!'
      return // the API needs a token, and the popup sends the user to login
    } else {
      this.user = this.webStorageService.getUserFormToken()
    }
    this.loadInvoices()
  }

  public loadInvoices(): void {
    this.invoiceService.getAllInvoices().subscribe(
      (invoices : Invoice[])=> {
        this.invoices = invoices
        const names : string[] = [...new Set(invoices.map(invoice => invoice.invoiceDetail.problem.type))].sort()
        this.types = names.map(name => ({name, count: invoices.filter(invoice => invoice.invoiceDetail.problem.type === name).length}))
        // The last invoice of the selected type may just have been deleted
        if (!names.includes(this.selectedType!)) this.selectedType = null
      },
      (responseError) => {
        this.visible = true
        this.headerTitle = 'Error Loading Invoice';
        this.iconMode = 'ERROR'
        this.body = responseError['error']['detail']
      })
  }

  protected get visibleInvoices() : Invoice[] {
    return this.invoices.filter(({iId, invoiceDetail: {problem, member, company}}) =>
      (this.selectedType === null || problem.type === this.selectedType)
      && matchesSearch(this.searchText, [String(iId), member.fullname, member.roomNumber, company.name]))
  }

  protected toggleInvoice(iId : number) : void {
    if (!this.openedInvoices.delete(iId)) {
      this.openedInvoices.add(iId)
    }
  }

  protected clearFilters() : void {
    this.searchText = ''
    this.selectedType = null
  }

  protected onClickedRemoveInvoice(iId : number): void {
    this.invoiceService.removeInvoice(iId).subscribe((res) => {
      if (res) {
        this.loadInvoices()
      }
    }, (responseError) => {
      this.visible = true
      this.headerTitle = 'Error Deleting Invoice';
      this.iconMode = 'ERROR'
      this.body = responseError['error']['detail']
    })

  }

  protected confirmDelete() : void {
    const id = this.invoiceToDelete!.iId
    this.invoiceToDelete = null
    this.onClickedRemoveInvoice(id)
  }

  protected setCloseEvent() : void {
    this.visible = false;
    this.processEvent()
  }

  protected setOkEvent() : void {
    this.visible = false;
    this.processEvent()
  }

  private processEvent(): void {
    if (this.headerTitle ==='Warning Authentication') {
      this.router.navigate(['login']).then(() => (this.webStorageService.clearSession()))
    }
    else if (this.headerTitle ==='Error Loading Invoice' || this.headerTitle ==='Error Deleting Member'){
      this.router.navigate(['/login']).then(() => (this.webStorageService.clearSession()));
    }
  }

}
