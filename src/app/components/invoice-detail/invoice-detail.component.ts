import {Component, OnInit} from '@angular/core';
import {Payload} from "../../entities/payload";
import {ActivatedRoute, Router} from "@angular/router";
import {InvoiceDetailService} from "../../services/invoice-detail.service";
import {InvoiceDetail} from "../../entities/invoice-detail";
import {User} from "../../entities/user";
import {WebStorageService} from "../../services/web-storage.service";
import {FormControl, FormGroup, Validators} from "@angular/forms";

@Component({
  selector: 'app-invoice-detail',
  templateUrl: './invoice-detail.component.html',
  styleUrl: './invoice-detail.component.css'
})
export class InvoiceDetailComponent implements OnInit {
  protected declare form: FormGroup;
  protected enableFormEdit: boolean = false
  protected declare invoiceDetail: InvoiceDetail
  protected declare payload: Payload | null
  protected declare user : User | null
  // ** Popup
  protected iconMode : 'WARN' | 'ERROR' | 'SUCCESS' = 'WARN';
  public visible : boolean = false;
  protected headerTitle : string = 'Login Failed';
  protected body! : string;

  constructor(private readonly router: Router,
              private readonly activatedRoute: ActivatedRoute,
              private readonly invoiceDetailService: InvoiceDetailService,
              private readonly webStorageService: WebStorageService) {
  }

  ngOnInit(): void {
    if (this.webStorageService.getUserFormToken() === null) { // case user still logged in
      this.visible = true
      this.headerTitle = 'Warning Authentication';
      this.iconMode = 'WARN'
      this.body = 'You are not allow here!'
    } else {
      this.user = this.webStorageService.getUserFormToken()
    }
    this.form = new FormGroup({
      cost : new FormControl(null,[Validators.required]),
      dateStart : new FormControl(null,[Validators.required]),
      dateEnd : new FormControl(null,[Validators.required]),
      description : new FormControl(null,[Validators.required]),
    })
    this.activatedRoute.queryParams.subscribe(params => {
      const ivId = params['ivId'];
      this.invoiceDetailService.getInvoiceDetail(ivId).subscribe(
        (invoiceDetail:InvoiceDetail) => {
          this.invoiceDetail = invoiceDetail
          this.invoiceDetail.cid = invoiceDetail.company.cid
          this.invoiceDetail.pid = invoiceDetail.problem.pid
          this.invoiceDetail.mid = invoiceDetail.member.mid
          this.form.patchValue({
            cost : invoiceDetail.cost,
            dateStart : invoiceDetail.dateStart,
            dateEnd: invoiceDetail.dateEnd,
            description : invoiceDetail.description,
          })
        }, (responseError) => {
          this.visible = true
          this.headerTitle = 'Error Loading Invoice Detail';
          this.iconMode = 'ERROR'
          this.body = responseError['error']['detail']
        })
    })
  }

  protected onClickEnableFormEdit() : void {
    this.enableFormEdit = !this.enableFormEdit;
  }

  protected edit() : void {
    if (this.form.valid) {
      const values = this.form.value;
      // No need reload because invoiceDetail is showing on html
      const invoiceDetail: InvoiceDetail = new InvoiceDetail();
      invoiceDetail.mid = this.invoiceDetail.mid;
      invoiceDetail.pid = this.invoiceDetail.pid;
      invoiceDetail.cid = this.invoiceDetail.cid;
      invoiceDetail.ivId = this.invoiceDetail.ivId;
      invoiceDetail.dateStart = values.dateStart;
      invoiceDetail.dateEnd = values.dateEnd;
      invoiceDetail.description = values.description;
      invoiceDetail.cost = values.cost;
      this.invoiceDetailService.editInvoiceDetail(invoiceDetail).subscribe(res => {
        if (res) {
          this.visible = true
          this.headerTitle ='Updated Successfully'
          this.iconMode = 'SUCCESS'
          this.body = 'Updated Successfully'
        }
      }, (responseError) => {
        this.visible = true
        this.headerTitle = 'Error Updated'
        this.iconMode = 'ERROR'
        this.body = responseError['error']['message']
      })
    } else {
      this.visible = true
      this.headerTitle ='Warning Validation'
      this.iconMode = 'WARN'
      this.body = 'Input Invalid'
    }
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
    else if (this.headerTitle ==='Error Loading Invoice Detail'){
      this.router.navigate(['/login']).then(() => (this.webStorageService.clearSession()));
    }
    else if (this.headerTitle ==='Updated Successfully'){
      this.router.navigate(['/home'])
    }
  }

}
