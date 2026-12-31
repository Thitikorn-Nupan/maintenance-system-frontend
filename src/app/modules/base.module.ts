import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {AlertsComponent} from "../alerts/alerts.component";
import {IconComponent} from "../components/icon/icon.component";

/** What the menu and the alerts need before any page is loaded, and the pages too */
@NgModule({
  declarations: [IconComponent, AlertsComponent],
  imports: [CommonModule],
  exports: [IconComponent, AlertsComponent]
})
export class BaseModule {
}
