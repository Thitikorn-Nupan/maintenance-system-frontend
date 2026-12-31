import {NgModule} from '@angular/core';
import {RouterModule, Routes, UrlMatcher} from '@angular/router';

/** Leaves the address to the routes of a module, so that the module is only loaded for its own pages */
const pages = (...names: string[]): UrlMatcher => segments => names.includes(segments[0]?.path) ? {consumed: []} : null

// A user may only look at the companies and at their own invoices, and change their own account. The backend has the same rules
const routes: Routes = [
  {path: '', redirectTo: 'login', pathMatch: 'full'},
  {
    matcher: pages('login', 'sign-up', 'forgot-password', 'confirm-email', 'set-password', 'auth'),
    loadChildren: () => import('./modules/login.module').then(file => file.LoginModule)
  },
  {
    matcher: pages('home', 'users', 'rooms', 'invoices'),
    loadChildren: () => import('./modules/admin.module').then(file => file.AdminModule)
  },
  {
    matcher: pages('companies', 'my-invoices'),
    loadChildren: () => import('./modules/resident.module').then(file => file.ResidentModule)
  },
  {
    matcher: pages('user-edit-form'),
    loadChildren: () => import('./modules/account.module').then(file => file.AccountModule)
  },
  {path: '**', redirectTo: 'login'},
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {bindToComponentInputs: true})], // , {useHash: true}
  exports: [RouterModule]
})
export class AppRoutingModule {
}
