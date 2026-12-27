import {Component, OnInit} from '@angular/core';
import {Company} from "../../entities/company";
import { Router} from "@angular/router";
import {CompanyService} from "../../services/company.service";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {User} from "../../entities/user";
import {WebStorageService} from "../../services/web-storage.service";

@Component({
  selector: 'app-company-add',
  templateUrl: './company-add.component.html',
  styleUrl: './company-add.component.css'
})
export class CompanyAddComponent implements OnInit {
  protected declare form: FormGroup;
  protected declare user : User | null
  protected declare company : Company
  // ** Popup
  protected iconMode : 'WARN' | 'ERROR' | 'SUCCESS'= 'WARN';
  public visible : boolean = false;
  protected headerTitle : string = 'Login Failed';
  protected body! : string;

  constructor(private readonly companyService: CompanyService,
              private readonly router: Router,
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
      name : new FormControl(null,[Validators.required]),
      address : new FormControl(null,[Validators.required]),
      cPhone : new FormControl(null,[Validators.required])
    })
  }

  protected save() : void {
    if (this.form.valid) {
      const values = this.form.value;
      this.company = new Company()
      this.company.name = values.name;
      this.company.address = values.address;
      this.company.cPhone = values.cPhone;
      this.companyService.addCompany(this.company).subscribe((res)=>{
        if (res) {
          this.visible = true
          this.headerTitle ='Created Successfully'
          this.iconMode = 'SUCCESS'
          this.body = 'Created Successfully'
        }
      },(responseError) => {
        this.visible = true
        this.headerTitle = 'Error Created'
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
    else if (this.headerTitle ==='Created Successfully' ){
      this.router.navigate(['/companies'])
    }
  }

}
