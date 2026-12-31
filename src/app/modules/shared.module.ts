import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {RouterModule} from "@angular/router";
import {DialogComponent} from "../components/dialog/dialog.component";
import {PopUpComponent} from "../components/pop-up/pop-up.component";
import {PaginationComponent} from "../components/pagination/pagination.component";
import {PasswordFieldComponent} from "../components/password-field/password-field.component";
import {SelectComponent} from "../components/select/select.component";
import {DateComponent} from "../components/date/date.component";
import {SocialLogoComponent} from "../components/social-logo/social-logo.component";
import {TypingDirective} from "../validation/typing.directive";
import {BaseModule} from "./base.module";

const PARTS = [
  DialogComponent,
  PopUpComponent,
  PaginationComponent,
  PasswordFieldComponent,
  SelectComponent,
  DateComponent,
  SocialLogoComponent,
  TypingDirective
]

/** What the pages have in common */
@NgModule({
  declarations: PARTS,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, BaseModule],
  exports: [...PARTS, CommonModule, FormsModule, ReactiveFormsModule, RouterModule, BaseModule]
})
export class SharedModule {
}
