import {NgModule} from '@angular/core';
import {BrowserModule} from '@angular/platform-browser';
import {AppRoutingModule} from './app-routing.module';
import {AppComponent} from './app.component';
import {MenubarComponent} from './components/menubar/menubar.component';
import {ProblemAndInvoiceDetailsComponent} from './components/problem-and-invoice-details/problem-and-invoice-details.component';
import {HTTP_INTERCEPTORS, HttpClientModule} from "@angular/common/http";
import {LoginComponent} from './components/login/login.component';
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {MembersComponent} from './components/members/members.component';
import {CompaniesComponent} from './components/companies/companies.component';
import {InvoicesComponent} from './components/invoices/invoices.component';
import {DialogComponent} from "./components/dialog/dialog.component";
import {FooterComponent} from './components/footer/footer.component';
import {CompanyEditComponent} from './components/company-edit/company-edit.component';
import {CompanyAddComponent} from './components/company-add/company-add.component';
import {MemberDialogComponent} from "./components/member-dialog/member-dialog.component";
import {InvoicePdfComponent} from "./components/invoice-pdf/invoice-pdf.component";
import {InvoiceDialogComponent} from './components/invoice-dialog/invoice-dialog.component';
import {UserEditComponent} from './components/user-edit/user-edit.component';
import {SignInComponent} from './components/sign-in/sign-in.component';
import {InvoiceAndInvoiceDetailAddComponent} from './components/invoice-and-invoice-detail-add/invoice-and-invoice-detail-add.component';
import {PopUpComponent} from "./components/pop-up/pop-up.component";
import {IconComponent} from "./components/icon/icon.component";
import {AlertsComponent} from "./alerts/alerts.component";
import {TypingDirective} from "./validation/typing.directive";
import {AlertInterceptor} from "./alerts/alert.interceptor";

@NgModule({
  declarations: [
    AppComponent,
    MenubarComponent,
    ProblemAndInvoiceDetailsComponent,
    LoginComponent,
    MembersComponent,
    CompaniesComponent,
    InvoicesComponent,
    DialogComponent,
    FooterComponent,
    CompanyEditComponent,
    CompanyAddComponent,
    MemberDialogComponent,
    InvoiceDialogComponent,
    InvoicePdfComponent,
    UserEditComponent,
    SignInComponent,
    InvoiceAndInvoiceDetailAddComponent,
    PopUpComponent,
    IconComponent,
    AlertsComponent,
    TypingDirective
  ],
    imports: [
        BrowserModule,
        AppRoutingModule,
        HttpClientModule,
        FormsModule,
        ReactiveFormsModule,
    ],
  providers: [{provide: HTTP_INTERCEPTORS, useClass: AlertInterceptor, multi: true}],
  bootstrap: [AppComponent]
})
export class AppModule {
}
