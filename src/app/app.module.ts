import {NgModule} from '@angular/core';
import {BrowserModule} from '@angular/platform-browser';
import {AppRoutingModule} from './app-routing.module';
import {AppComponent} from './app.component';
import {MenubarComponent} from './components/menubar/menubar.component';
import {ProblemAndInvoiceDetailsComponent} from './components/problem-and-invoice-details/problem-and-invoice-details.component';
import {HTTP_INTERCEPTORS, HttpClientModule} from "@angular/common/http";
import {LoginComponent} from './components/login/login.component';
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {RoomsComponent} from "./components/rooms/rooms.component";
import {RoomDialogComponent} from "./components/room-dialog/room-dialog.component";
import {UsersComponent} from "./components/users/users.component";
import {CompaniesComponent} from './components/companies/companies.component';
import {InvoicesComponent} from './components/invoices/invoices.component';
import {DialogComponent} from "./components/dialog/dialog.component";
import {FooterComponent} from './components/footer/footer.component';
import {CompanyDialogComponent} from "./components/company-dialog/company-dialog.component";
import {UserDialogComponent} from "./components/user-dialog/user-dialog.component";
import {FilePreviewComponent} from "./components/file-preview/file-preview.component";
import {IncomeReportDialogComponent} from "./components/income-report-dialog/income-report-dialog.component";
import {InvoiceDialogComponent} from './components/invoice-dialog/invoice-dialog.component';
import {UserEditComponent} from './components/user-edit/user-edit.component';
import {SignUpComponent} from "./components/sign-up/sign-up.component";
import {ForgotPasswordComponent} from "./components/forgot-password/forgot-password.component";
import {PasswordFieldComponent} from "./components/password-field/password-field.component";
import {SocialLoginComponent} from "./components/social-login/social-login.component";
import {MyInvoicesComponent} from "./components/my-invoices/my-invoices.component";
import {NewInvoiceDialogComponent} from "./components/new-invoice-dialog/new-invoice-dialog.component";
import {PopUpComponent} from "./components/pop-up/pop-up.component";
import {ThaiAddressComponent} from "./components/thai-address/thai-address.component";
import {ConfirmEmailComponent} from "./components/confirm-email/confirm-email.component";
import {SelectComponent} from "./components/select/select.component";
import {DateComponent} from "./components/date/date.component";
import {PaginationComponent} from "./components/pagination/pagination.component";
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
    UsersComponent,
    RoomsComponent,
    MyInvoicesComponent,
    CompaniesComponent,
    InvoicesComponent,
    DialogComponent,
    FooterComponent,
    CompanyDialogComponent,
    UserDialogComponent,
    RoomDialogComponent,
    InvoiceDialogComponent,
    FilePreviewComponent,
    IncomeReportDialogComponent,
    UserEditComponent,
    SignUpComponent,
    ForgotPasswordComponent,
    PasswordFieldComponent,
    SocialLoginComponent,
    NewInvoiceDialogComponent,
    PopUpComponent,
    PaginationComponent,
    ThaiAddressComponent,
    SelectComponent,
    ConfirmEmailComponent,
    DateComponent,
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
