import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {ProblemAndInvoiceDetailsComponent} from "./components/problem-and-invoice-details/problem-and-invoice-details.component";
import {LoginComponent} from "./components/login/login.component";
import {MembersComponent} from "./components/members/members.component";
import {CompaniesComponent} from "./components/companies/companies.component";
import {InvoicesComponent} from "./components/invoices/invoices.component";
import {CompanyEditComponent} from "./components/company-edit/company-edit.component";
import {CompanyAddComponent} from "./components/company-add/company-add.component";
import {UserEditComponent} from "./components/user-edit/user-edit.component";
import {InvoiceAndInvoiceDetailAddComponent} from "./components/invoice-and-invoice-detail-add/invoice-and-invoice-detail-add.component";
import {adminGuard, loginGuard} from "./auth/auth.guard";

const routes: Routes = [
  {path: '', redirectTo: 'login', pathMatch: 'full'},
  {path: 'login', component: LoginComponent, canActivate: [loginGuard]},
  // Every page in here needs a logged in admin
  {
    path: '', canActivateChild: [adminGuard], children: [
      {path: 'home', component: ProblemAndInvoiceDetailsComponent},
      {path: 'members', component: MembersComponent},
      {path: 'company-form', component: CompanyAddComponent},
      {path: 'invoice-form', component: InvoiceAndInvoiceDetailAddComponent},
      {path: 'companies', component: CompaniesComponent},
      {path: 'companies/edit', component: CompanyEditComponent},
      {path: 'invoices', component: InvoicesComponent},
      {path: 'user-edit-form', component: UserEditComponent},
    ]
  },
  {path: '**', redirectTo: 'login'},
];

@NgModule({
  imports: [RouterModule.forRoot(routes)], // , {useHash: true}
  exports: [RouterModule]
})
export class AppRoutingModule {
}
