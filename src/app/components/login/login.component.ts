import {Component, OnInit} from '@angular/core';
import {UserAuthenticateService} from "../../services/user-authenticate.service";
import {Router} from "@angular/router";
import {Login} from "../../entities/register/login";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {WebStorageService} from "../../services/web-storage.service";
import {ResponseLogin} from "../../entities/response-login";

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {

  protected declare form: FormGroup;
  protected declare loginRequest : Login
  // ** Popup
  protected iconMode : 'WARN' | 'ERROR' = 'WARN';
  public visible : boolean = false;
  protected headerTitle : string = 'Login Failed';
  protected body! : string;


  constructor(private readonly userAuthenticateService: UserAuthenticateService,
              private readonly webStorageService :WebStorageService,
              private readonly router: Router) {
  }

  ngOnInit(): void {
    if (this.webStorageService.getUserFormToken() !== null) { // case user still logged in
      this.router.navigate(['home']);
    }
    else {
      this.loginRequest = new Login()
      this.form = new FormGroup({
          email: new FormControl(null,Validators.required),
          password: new FormControl(null,Validators.required)
        }
      )
    }
  }


  protected login() : void {
    if (this.form.valid) {
      const values :any = this.form.value
      this.loginRequest.email = values.email
      this.loginRequest.password = values.password
      this.userAuthenticateService.login(this.loginRequest).subscribe((res:ResponseLogin) => {
        if (res !== null) {
          this.webStorageService.setSession("jwtResponse",res);
          this.router.navigate(['home']).then(() => (window.location.reload()))
        }
      },(errorResponse : any) : void => {
        this.visible = true
        this.headerTitle ='Error Login'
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


  protected setCloseEvent() : void  {
    this.visible = false;
  }

  protected setOkEvent() : void  {
    this.visible = false;
  }

}
