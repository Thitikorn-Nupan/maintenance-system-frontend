import {Component, OnInit, ViewChild} from '@angular/core';
import {Problem} from "../../entities/problem";
import {Router} from "@angular/router";
import {ProblemService} from "../../services/problem.service";
import {InvoiceDetail} from "../../entities/invoice-detail";
import {CompanyService} from "../../services/company.service";
import {MemberService} from "../../services/member.service";
import {InvoiceService} from "../../services/invoice.service";
import {Invoice} from "../../entities/invoice";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {User} from "../../entities/user";
import {WebStorageService} from "../../services/web-storage.service";
import {InvoicesComponent} from "../invoices/invoices.component";

@Component({
  selector: 'app-invoice-and-invoice-detail-add',
  templateUrl: './invoice-and-invoice-detail-add.component.html',
  styleUrl: './invoice-and-invoice-detail-add.component.css'
})
export class InvoiceAndInvoiceDetailAddComponent implements OnInit{

  protected declare invoiceDetail : InvoiceDetail;
  protected declare invoice : Invoice;
  protected declare form: FormGroup;
  protected declare user : User | null
  protected declare problems : Problem[] // as category
  protected declare companiesId : number[]
  protected declare membersId : number[]
  @ViewChild(InvoicesComponent,{static : false}) // for reload invoices table on InvoicesComponent component
  private invoicesComponent! :InvoicesComponent

  // ** Popup
  protected iconMode : 'WARN' | 'ERROR' | 'SUCCESS' = 'WARN';
  public visible : boolean = false;
  protected headerTitle : string = 'Login Failed';
  protected body! : string;

  constructor(private readonly router : Router,
              private readonly problemService : ProblemService,
              private readonly companyService : CompanyService,
              private readonly memberService : MemberService,
              private readonly invoiceService : InvoiceService ,
              private readonly webStorageService: WebStorageService) {
  }

  ngOnInit(): void {
    if (this.webStorageService.getUserFormToken() === null) { // case user still logged in
      /*this.router.navigate(['login']).then(() => {
        this.webStorageService.clearSession()
        alert('You are not logged in!')
      });*/
      this.visible = true
      this.headerTitle = 'Warning Authentication';
      this.iconMode = 'WARN'
      this.body = 'You are not allow here!'
    } else {
      this.user = this.webStorageService.getUserFormToken()
    }
    this.invoiceDetail = new InvoiceDetail()
    this.invoice = new Invoice()
    this.form = new FormGroup({
      cost : new FormControl(null,[Validators.required]),
      dateStart : new FormControl(null,[Validators.required]),
      dateEnd : new FormControl(null,[Validators.required]),
      description : new FormControl(null,[Validators.required]),
    })
    // load problems
    this.problemService.problemsReplaySubject.subscribe((problems: Problem[]) => (this.problems = problems))
    // load companies id
    this.companyService.getAllCompaniesId().subscribe((res : number[]) => (this.companiesId = res),
      (errorResponse) => {
        /*alert(`Failed load ids cause ${errorResponse.error['detail']}`);
        this.router.navigate(['/login']).then(() => (this.webStorageService.clearSession()));*/
        this.visible = true
        this.headerTitle = 'Error Loading Company Id'
        this.iconMode = 'ERROR'
        this.body = errorResponse['error']['message']
    })
    // load members id
    this.memberService.getAllMembersId().subscribe((res : number[]) =>(this.membersId = res) ,
      (errorResponse) => {
      /*alert(`Failed load ids cause ${errorResponse.error['detail']}`);
      this.router.navigate(['/login']).then(() => (this.webStorageService.clearSession()));*/
        this.visible = true
        this.headerTitle = 'Error Loading Member Id'
        this.iconMode = 'ERROR'
        this.body = errorResponse['error']['message']
    })
  }

  protected onSelectedProblem(pid: number): void {
    this.invoiceDetail.pid = pid;
  }

  protected onSelectedCompanyId(cid: number): void {
    this.invoiceDetail.cid = cid
  }

  protected onSelectedMemberId(mid: number): void {
    this.invoiceDetail.mid = mid
  }

  protected save() : void {
    if (this.form.valid && this.invoiceDetail.cid && this.invoiceDetail.pid && this.invoiceDetail.mid) {
      const values = this.form.value;
      this.invoice.dateCreate = new Date();
      this.invoiceDetail.dateStart = values.dateStart;
      this.invoiceDetail.dateEnd = values.dateEnd;
      this.invoiceDetail.description = values.description;
      this.invoiceDetail.cost = values.cost;
      this.invoice.invoiceDetail = this.invoiceDetail
      this.invoiceService.addInvoice(this.invoice).subscribe(res => {
        if (res) {
          this.form.reset()
          this.invoiceDetail.pid = 0
          this.invoiceDetail.cid = 0
          this.invoiceDetail.mid = 0
          this.visible = true
          this.headerTitle ='Created Successfully'
          this.iconMode = 'SUCCESS'
          this.body = 'Created Successfully'
        }
      }, (responseError) => {
        this.visible = true
        this.headerTitle = 'Error Created'
        this.iconMode = 'ERROR'
        this.body = responseError['error']['message']
      })
      this.invoicesComponent?.loadInvoices() // need to call if you don't want refresh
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
    else if (this.headerTitle ==='Created Successfully' ){
      this.router.navigate(['/invoices'])
    }
  }

}
