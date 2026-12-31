import {NgModule} from '@angular/core';
import {RouterModule, Routes} from "@angular/router";
import {allow} from "../auth/auth.guard";
import {ProblemAndInvoiceDetailsComponent} from "../components/problem-and-invoice-details/problem-and-invoice-details.component";
import {UsersComponent} from "../components/users/users.component";
import {UserDialogComponent} from "../components/user-dialog/user-dialog.component";
import {RoomsComponent} from "../components/rooms/rooms.component";
import {RoomDialogComponent} from "../components/room-dialog/room-dialog.component";
import {InvoicesComponent} from "../components/invoices/invoices.component";
import {InvoiceDialogComponent} from "../components/invoice-dialog/invoice-dialog.component";
import {NewInvoiceDialogComponent} from "../components/new-invoice-dialog/new-invoice-dialog.component";
import {IncomeReportDialogComponent} from "../components/income-report-dialog/income-report-dialog.component";
import {FilePreviewComponent} from "../components/file-preview/file-preview.component";
import {SharedModule} from "./shared.module";

const routes: Routes = [
  {
    path: '', canActivateChild: [allow('admin')], children: [
      {path: 'home', component: ProblemAndInvoiceDetailsComponent},
      {path: 'users', component: UsersComponent},
      {path: 'rooms', component: RoomsComponent},
      {path: 'invoices', component: InvoicesComponent},
    ]
  },
];

/** The pages of the admin */
@NgModule({
  declarations: [
    ProblemAndInvoiceDetailsComponent,
    UsersComponent,
    UserDialogComponent,
    RoomsComponent,
    RoomDialogComponent,
    InvoicesComponent,
    InvoiceDialogComponent,
    NewInvoiceDialogComponent,
    IncomeReportDialogComponent,
    FilePreviewComponent
  ],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class AdminModule {
}
