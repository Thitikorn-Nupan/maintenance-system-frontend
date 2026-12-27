import {Component, OnInit} from '@angular/core';
import {Payload} from "../../entities/payload";
import {Router} from "@angular/router";
import {Invoice} from "../../entities/invoice";
import {InvoiceService} from "../../services/invoice.service";
import {User} from "../../entities/user";
import {WebStorageService} from "../../services/web-storage.service";

@Component({
  selector: 'app-invoices',
  templateUrl: './invoices.component.html',
  styleUrl: './invoices.component.css'
})
export class InvoicesComponent implements OnInit {

  protected declare user : User | null
  protected declare invoices : Invoice[]
  protected enableDetail : boolean = false
  protected enableSpinner : boolean = false
  protected declare invoice : Invoice
  protected declare payload : Payload | null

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
    } else {
      this.user = this.webStorageService.getUserFormToken()
    }
    this.loadInvoices()
  }

  public loadInvoices(): void {
    this.invoiceService.getAllInvoices().subscribe(
      (invoices : Invoice[])=> (this.invoices = invoices),
      (responseError) => {
        this.visible = true
        this.headerTitle = 'Error Loading Invoice';
        this.iconMode = 'ERROR'
        this.body = responseError['error']['detail']
      })
  }

  protected onClickEnableDetail(invoice: Invoice) : void {
    this.invoice = invoice
    this.enableSpinner = true
    this.enableDetail = false
    setTimeout(() => {
      this.enableDetail  = true
      this.enableSpinner = false
    },500)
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
