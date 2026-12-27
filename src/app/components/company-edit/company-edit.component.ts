import {Component, OnInit} from '@angular/core';
import {Company} from "../../entities/company";
import {CompanyService} from "../../services/company.service";
import {ActivatedRoute, Router} from "@angular/router";
import {WebStorageService} from "../../services/web-storage.service";
import {User} from "../../entities/user";
import {FormControl, FormGroup, Validators} from "@angular/forms";

@Component({
  selector: 'app-company-edit',
  templateUrl: './company-edit.component.html',
  styleUrl: './company-edit.component.css'
})
export class CompanyEditComponent implements OnInit{
  protected declare form: FormGroup;
  protected declare user : User | null
  protected declare company : Company
  // protected declare payload: Payload | null
  // ** Popup
  protected iconMode : 'WARN' | 'ERROR' = 'WARN';
  public visible : boolean = false;
  protected headerTitle : string = 'Login Failed';
  protected body! : string;

  constructor(private readonly companyService: CompanyService,
              private readonly activatedRoute: ActivatedRoute,
              private readonly router: Router,
              private readonly webStorageService: WebStorageService) {
  }

  ngOnInit(): void {
    if (this.webStorageService.getUserFormToken() === null) { // case user still logged in
      this.headerTitle = 'Warning Authentication';
      this.iconMode = 'WARN'
      this.body = 'You are not allow here!'
    } else {
      this.user = this.webStorageService.getUserFormToken()
    }
    this.form = new FormGroup({
      name : new FormControl(null,[Validators.required]),
      address : new FormControl(null,[Validators.required]),
      cPhone : new FormControl(null,[Validators.required])
    })
    this.activatedRoute.queryParams.subscribe(params => {
      const cid = params['cid'];
      this.companyService.getCompany(Number(cid)).subscribe(
        (company: Company) => {
        this.company = company
          this.form.patchValue({
            name: company.name,
            address : company.address,
            cPhone : company.cPhone,
          })
      }, (responseError) => {
          this.visible = true
          this.headerTitle = 'Error Loading Company';
          this.iconMode = 'ERROR'
          this.body = responseError['error']['detail']
        })
    })
  }


  protected edit() : void {
    if (this.form.valid) {
      const values = this.form.value;
      const company = new Company()
      company.cid = this.company.cid;
      company.name = values.name;
      company.address = values.address;
      company.cPhone = values.cPhone;
      this.companyService.editCompany(company).subscribe((res)=>{
        if (res) {
          this.router.navigate(['/companies'])
        }
      },(responseError) => {
        this.visible = true
        this.headerTitle ='Error Edited Company'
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

  protected setOkEvent(): void {
    this.visible = false;
    this.processEvent()
  }

  private processEvent() : void {
    if (this.headerTitle ==='Warning Authentication') {
      this.router.navigate(['login']).then(() => (this.webStorageService.clearSession()))
    }
    else if (this.headerTitle ==='Error Loading Company' ){
      this.router.navigate(['/login']).then(() => (this.webStorageService.clearSession()));
    }
  }

}
