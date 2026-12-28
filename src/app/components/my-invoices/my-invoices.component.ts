import {Component, OnInit} from '@angular/core';
import {Invoice} from "../../entities/invoice";
import {InvoiceService} from "../../services/invoice.service";
import {WebStorageService} from "../../services/web-storage.service";
import {typeIcon} from "../../utils/type-icon";

/** Read-only table of the invoices that belong to the resident who is logged in */
@Component({
  selector: 'app-my-invoices',
  templateUrl: './my-invoices.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/table.css']
})
export class MyInvoicesComponent implements OnInit {

  protected state : 'loading' | 'ready' | 'error' = 'loading'
  protected invoices : Invoice[] = []
  protected total = 0
  protected readonly typeIcon = typeIcon

  constructor(private readonly invoiceService: InvoiceService,
              private readonly webStorageService: WebStorageService) {}

  ngOnInit(): void {
    this.load()
  }

  protected load(): void {
    this.state = 'loading'
    this.invoiceService.getMyInvoices().subscribe({
      next: invoices => {
        this.invoices = invoices
        this.total = invoices.reduce((sum, invoice) => sum + (invoice.invoiceDetail.cost ?? 0), 0)
        this.state = 'ready'
      },
      error: () => {
        if (this.webStorageService.role()) this.state = 'error'
        else this.webStorageService.clearSession() // the session ended while the page was open
      }
    })
  }

}
