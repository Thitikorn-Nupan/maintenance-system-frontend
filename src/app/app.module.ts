import {NgModule} from '@angular/core';
import {BrowserModule} from '@angular/platform-browser';
import {HTTP_INTERCEPTORS, HttpClientModule} from "@angular/common/http";
import {AppRoutingModule} from './app-routing.module';
import {AppComponent} from './app.component';
import {AlertInterceptor} from "./alerts/alert.interceptor";
import {FooterComponent} from './components/footer/footer.component';
import {MenubarComponent} from './components/menubar/menubar.component';
import {BaseModule} from "./modules/base.module";

/** What every page shows. The pages themselves are in the modules folder, and only load when somebody opens them */
@NgModule({
  declarations: [
    AppComponent,
    MenubarComponent,
    FooterComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    BaseModule
  ],
  providers: [{provide: HTTP_INTERCEPTORS, useClass: AlertInterceptor, multi: true}],
  bootstrap: [AppComponent]
})
export class AppModule {
}
