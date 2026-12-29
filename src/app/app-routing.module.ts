import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {ProblemAndInvoiceDetailsComponent} from "./components/problem-and-invoice-details/problem-and-invoice-details.component";
import {LoginComponent} from "./components/login/login.component";
import {RoomsComponent} from "./components/rooms/rooms.component";
import {UsersComponent} from "./components/users/users.component";
import {MyInvoicesComponent} from "./components/my-invoices/my-invoices.component";
import {SignUpComponent} from "./components/sign-up/sign-up.component";
import {ForgotPasswordComponent} from "./components/forgot-password/forgot-password.component";
import {CompaniesComponent} from "./components/companies/companies.component";
import {InvoicesComponent} from "./components/invoices/invoices.component";
import {ConfirmEmailComponent} from "./components/confirm-email/confirm-email.component";
import {UserEditComponent} from "./components/user-edit/user-edit.component";
import {allow, visitorOnly} from "./auth/auth.guard";

const routes: Routes = [
  {path: '', redirectTo: 'login', pathMatch: 'full'},
  {
    path: '', canActivateChild: [visitorOnly], children: [
      {path: 'login', component: LoginComponent},
      {path: 'sign-up', component: SignUpComponent},
      {path: 'forgot-password', component: ForgotPasswordComponent},
    ]
  },
  // A user may only look at the companies and at their own invoices, and change their own account. The backend has the same rules
  {path: 'companies', component: CompaniesComponent, canActivate: [allow('admin', 'user')]},
  {path: 'user-edit-form', component: UserEditComponent, canActivate: [allow('admin', 'user')]},
  {path: 'confirm-email', component: ConfirmEmailComponent}, // may be opened on a phone where nobody is logged in
  {path: 'my-invoices', component: MyInvoicesComponent, canActivate: [allow('user')]},
  {
    path: '', canActivateChild: [allow('admin')], children: [
      {path: 'home', component: ProblemAndInvoiceDetailsComponent},
      {path: 'users', component: UsersComponent},
      {path: 'rooms', component: RoomsComponent},
      {path: 'invoices', component: InvoicesComponent},
    ]
  },
  {path: '**', redirectTo: 'login'},
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {bindToComponentInputs: true})], // , {useHash: true}
  exports: [RouterModule]
})
export class AppRoutingModule {
}
