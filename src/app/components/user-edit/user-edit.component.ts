import {Component, OnInit} from '@angular/core';
import {Payload} from "../../entities/payload";
import {Router} from "@angular/router";
import {UserAuthenticateService} from "../../services/user-authenticate.service";
import {User} from "../../entities/user";
import {WebStorageService} from "../../services/web-storage.service";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {Login} from "../../entities/register/login";

@Component({
  selector: 'app-user-edit',
  templateUrl: './user-edit.component.html',
  styleUrl: './user-edit.component.css'
})
export class UserEditComponent implements OnInit {

  protected declare payload: Payload | null
  protected declare user : User | null
  protected declare form: FormGroup;
  protected declare loginRequest : Login
  // ** Popup
  protected iconMode : 'WARN' | 'ERROR' | 'SUCCESS' = 'WARN';
  public visible : boolean = false;
  protected headerTitle : string = 'Login Failed';
  protected body! : string;



  constructor(private readonly router: Router,
              private readonly userAuthenticateService: UserAuthenticateService,
              private readonly webStorageService: WebStorageService) {
  }

  ngOnInit(): void {
    if (this.webStorageService.getUserFormToken() === null) { // case user still logged in
      this.visible = true
      this.headerTitle = 'Warning Authentication';
      this.iconMode = 'WARN'
      this.body = 'You are not allow here!'
    }
    else {
      this.loginRequest = new Login()
      this.form = new FormGroup({
          email: new FormControl(null,Validators.required),
          fullname: new FormControl(null,Validators.required),
          oldPassword: new FormControl(null,Validators.required),
          password: new FormControl(null,Validators.required)
        }
      )
      this.user = this.webStorageService.getUserFormToken()
      if (this.user) {
        this.form.patchValue({
          email : this.user.email,
          fullname : this.user.fullname,
        })
      }
    }
  }


  protected edit() : void {
    if (this.form.valid) {
      this.loginRequest.fullname = this.form.get('fullname')?.value;
      this.loginRequest.email = this.form.get('email')?.value;
      this.loginRequest.password = this.form.get('password')?.value;
      this.loginRequest.oldPassword = this.form.get('oldPassword')?.value;
      this.userAuthenticateService.editUser(this.loginRequest).subscribe((res: User): void => {
        if (res) {
          this.visible = true
          this.headerTitle ='Edited Successfully'
          this.iconMode = 'SUCCESS'
          this.body = 'Edited Successfully'
        }
      },(errorResponse : any): void => {
        this.visible = true
        this.headerTitle = 'Error Editing User';
        this.iconMode = 'ERROR'
        this.body = errorResponse['error']['message']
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

  private processEvent(): void {
    if (this.headerTitle ==='Warning Authentication') {
      this.router.navigate(['login']).then(() => (this.webStorageService.clearSession()))
    }
    else if (this.headerTitle ==='Edited Successfully'){
      this.router.navigate(['home']).then(() => (this.webStorageService.clearSession()))
    }

  }

}
