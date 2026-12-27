import {NgModule} from '@angular/core';
import {BrowserModule} from '@angular/platform-browser';
import {AppRoutingModule} from './app-routing.module';
import {AppComponent} from './app.component';
import {MenubarComponent} from './components/menubar/menubar.component';
import {ProblemAndInvoiceDetailsComponent} from './components/problem-and-invoice-details/problem-and-invoice-details.component';
import {HttpClientModule} from "@angular/common/http";
import {LoginComponent} from './components/login/login.component';
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {MembersComponent} from './components/members/members.component';
import {CompaniesComponent} from './components/companies/companies.component';
import {InvoicesComponent} from './components/invoices/invoices.component';
import {MemberEditComponent} from './components/member-edit/member-edit.component';
import {FooterComponent} from './components/footer/footer.component';
import {CompanyEditComponent} from './components/company-edit/company-edit.component';
import {CompanyAddComponent} from './components/company-add/company-add.component';
import {MemberAddComponent} from './components/member-add/member-add.component';
import {InvoiceDetailComponent} from './components/invoice-detail/invoice-detail.component';
import {UserEditComponent} from './components/user-edit/user-edit.component';
import {SignInComponent} from './components/sign-in/sign-in.component';
import {InvoiceAndInvoiceDetailAddComponent} from './components/invoice-and-invoice-detail-add/invoice-and-invoice-detail-add.component';
import {PopUpComponent} from "./components/pop-up/pop-up.component";

@NgModule({
  declarations: [
    AppComponent,
    MenubarComponent,
    ProblemAndInvoiceDetailsComponent,
    LoginComponent,
    MembersComponent,
    CompaniesComponent,
    InvoicesComponent,
    MemberEditComponent,
    FooterComponent,
    CompanyEditComponent,
    CompanyAddComponent,
    MemberAddComponent,
    InvoiceDetailComponent,
    UserEditComponent,
    SignInComponent,
    InvoiceAndInvoiceDetailAddComponent,
    PopUpComponent
  ],
    imports: [
        BrowserModule,
        AppRoutingModule,
        HttpClientModule,
        FormsModule,
        ReactiveFormsModule,
    ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {
}
