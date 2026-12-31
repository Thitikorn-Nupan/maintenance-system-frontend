import {NgModule} from '@angular/core';
import {RouterModule, Routes} from "@angular/router";
import {visitorOnly} from "../auth/auth.guard";
import {LoginComponent} from "../components/login/login.component";
import {SignUpComponent} from "../components/sign-up/sign-up.component";
import {ForgotPasswordComponent} from "../components/forgot-password/forgot-password.component";
import {ConfirmEmailComponent} from "../components/confirm-email/confirm-email.component";
import {SetPasswordComponent} from "../components/set-password/set-password.component";
import {SocialLoginComponent} from "../components/social-login/social-login.component";
import {SocialReturnComponent} from "../components/social-return/social-return.component";
import {SharedModule} from "./shared.module";

const routes: Routes = [
  {
    path: '', canActivateChild: [visitorOnly], children: [
      {path: 'login', component: LoginComponent},
      {path: 'sign-up', component: SignUpComponent},
      {path: 'forgot-password', component: ForgotPasswordComponent},
    ]
  },
  // The links in our emails. They may be opened on a phone where nobody is logged in, or where somebody is
  {path: 'confirm-email', component: ConfirmEmailComponent},
  {path: 'set-password', component: SetPasswordComponent},
  // LINE and Google come back here, also for somebody who is logged in and connects one
  {path: 'auth/:provider/callback', component: SocialReturnComponent},
];

/** The pages for somebody who is not logged in */
@NgModule({
  declarations: [
    LoginComponent,
    SignUpComponent,
    ForgotPasswordComponent,
    ConfirmEmailComponent,
    SetPasswordComponent,
    SocialLoginComponent,
    SocialReturnComponent
  ],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class LoginModule {
}
