import {NgModule} from '@angular/core';
import {RouterModule, Routes} from "@angular/router";
import {allow} from "../auth/auth.guard";
import {UserEditComponent} from "../components/user-edit/user-edit.component";
import {SharedModule} from "./shared.module";

const routes: Routes = [
  {path: 'user-edit-form', component: UserEditComponent, canActivate: [allow('admin', 'user')]},
];

/** The account of whoever is logged in */
@NgModule({
  declarations: [
    UserEditComponent
  ],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class AccountModule {
}
