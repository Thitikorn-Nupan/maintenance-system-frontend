import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {ProblemAndInvoiceDetailsComponent} from "./components/problem-and-invoice-details/problem-and-invoice-details.component";
import {LoginComponent} from "./components/login/login.component";
import {MembersComponent} from "./components/members/members.component";
import {CompaniesComponent} from "./components/companies/companies.component";
import {InvoicesComponent} from "./components/invoices/invoices.component";
import {MemberEditComponent} from "./components/member-edit/member-edit.component";
import {CompanyEditComponent} from "./components/company-edit/company-edit.component";
import {MemberAddComponent} from "./components/member-add/member-add.component";
import {CompanyAddComponent} from "./components/company-add/company-add.component";
import {InvoiceDetailComponent} from "./components/invoice-detail/invoice-detail.component";
import {UserEditComponent} from "./components/user-edit/user-edit.component";
import {InvoiceAndInvoiceDetailAddComponent} from "./components/invoice-and-invoice-detail-add/invoice-and-invoice-detail-add.component";
import {SignInComponent} from "./components/sign-in/sign-in.component";

const routes: Routes = [
  {path: 'home', component: ProblemAndInvoiceDetailsComponent},
  {path: 'login', component: LoginComponent},
  {path: 'sign-in', component: SignInComponent},
  {path: 'members', component: MembersComponent},
  {path: 'member-form', component: MemberAddComponent},
  {path: 'company-form', component: CompanyAddComponent},
  {path: 'invoice-form', component: InvoiceAndInvoiceDetailAddComponent},
  {path: 'members/edit', component: MemberEditComponent},
  {path: 'home/invoice-detail', component: InvoiceDetailComponent},
  {path: 'companies', component: CompaniesComponent},
  {path: 'companies/edit', component: CompanyEditComponent},
  {path: 'invoices', component: InvoicesComponent},
  {path: 'user-edit-form', component: UserEditComponent},
];

@NgModule({
  imports: [RouterModule.forRoot(routes)], // , {useHash: true}
  exports: [RouterModule]
})
export class AppRoutingModule {
}
