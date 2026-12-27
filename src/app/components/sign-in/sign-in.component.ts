import {Component, OnInit} from '@angular/core';
import {UserAuthenticateService} from "../../services/user-authenticate.service";
import {Router} from "@angular/router";
import {Payload} from "../../entities/payload";
import * as jwt_decode from "jwt-decode";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {Login} from "../../entities/register/login";
import {WebStorageService} from "../../services/web-storage.service";

@Component({
  selector: 'app-sign-in',
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.css'
})
export class SignInComponent implements OnInit{

  protected declare form: FormGroup;
  protected declare loginRequest : Login
  // ** Popup
  protected iconMode : 'WARN' | 'ERROR' | 'SUCCESS' = 'WARN';
  public visible : boolean = false;
  protected headerTitle : string = 'Login Failed';
  protected body! : string;

  constructor(private readonly userAuthenticateService: UserAuthenticateService,
              private readonly webStorageService :WebStorageService,
              private readonly router: Router,) {}

  ngOnInit(): void {
    if (this.webStorageService.getUserFormToken() !== null) { // case user still logged in
      this.router.navigate(['home']);
    }
    this.loginRequest = new Login()
    this.form = new FormGroup({
        email: new FormControl(null,Validators.required),
        fullname: new FormControl(null,Validators.required),
        password: new FormControl(null,Validators.required)
      }
    )
  }

  protected signIn() : void {
    if (this.form.valid) {
      const values :any = this.form.value
      this.loginRequest.fullname = values.fullname
      this.loginRequest.email = values.email
      this.loginRequest.password = values.password
      this.userAuthenticateService.signIn(this.loginRequest).subscribe((res : any) => {
        if (res) {
          this.visible = true
          this.headerTitle ='Signed In Successfully'
          this.iconMode = 'SUCCESS'
          this.body = 'Signed In Successfully'
        }
      },(errorResponse : any) => {
        this.visible = true
        this.headerTitle ='Error Sign In'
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
  }

  protected setOkEvent() : void {
    this.visible = false;
    if (this.iconMode ==='SUCCESS') {
      this.router.navigate(['/login'])
    }
  }


}
