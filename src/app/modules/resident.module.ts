import {NgModule} from '@angular/core';
import {RouterModule, Routes} from "@angular/router";
import {allow} from "../auth/auth.guard";
import {CompaniesComponent} from "../components/companies/companies.component";
import {CompanyDialogComponent} from "../components/company-dialog/company-dialog.component";
import {ThaiAddressComponent} from "../components/thai-address/thai-address.component";
import {MyInvoicesComponent} from "../components/my-invoices/my-invoices.component";
import {SharedModule} from "./shared.module";

const routes: Routes = [
  {path: 'companies', component: CompaniesComponent, canActivate: [allow('admin', 'user')]},
  {path: 'my-invoices', component: MyInvoicesComponent, canActivate: [allow('user')]},
];

/** What a resident may look at. The admin sees the companies too, and changes them there */
@NgModule({
  declarations: [
    CompaniesComponent,
    CompanyDialogComponent,
    ThaiAddressComponent,
    MyInvoicesComponent
  ],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class ResidentModule {
}
