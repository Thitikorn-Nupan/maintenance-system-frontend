import {Component, OnInit} from '@angular/core';
import {Company} from "../../entities/company";
import {Router} from "@angular/router";
import {CompanyService} from "../../services/company.service";
import {User} from "../../entities/user";
import {WebStorageService} from "../../services/web-storage.service";

@Component({
  selector: 'app-companies',
  templateUrl: './companies.component.html',
  styleUrl: './companies.component.css'
})
export class CompaniesComponent implements OnInit {

  protected declare user : User | null
  protected declare companies : Company[];

  // ** Popup
  protected iconMode : 'WARN' | 'ERROR' | 'SUCCESS' = 'WARN';
  public visible : boolean = false;
  protected headerTitle : string = 'Login Failed';
  protected body! : string;

  constructor(private readonly router: Router,
              private readonly companyService: CompanyService,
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
    this.loadCompanies()
  }

  private loadCompanies(): void {
    this.companyService.getAllCompanies().subscribe(
      (companies : Company[])=> (this.companies = companies),
      (responseError) => {
        this.visible = true
        this.headerTitle = 'Error Loading Company';
        this.iconMode = 'ERROR'
        this.body = responseError['error']['detail']
      })
  }


  protected onDeleteClicked(cid: number) {
    this.companyService.removeCompany(cid).subscribe((res)=> {
      if (res) {
        this.loadCompanies();
      }
    }, (responseError) => {
      this.visible = true
      this.headerTitle = 'Error Deleting Company';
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
    else if (this.headerTitle ==='Error Loading Company' || this.headerTitle ==='Error Deleting Member'){
      this.router.navigate(['/login']).then(() => (this.webStorageService.clearSession()));
    }
  }
}
