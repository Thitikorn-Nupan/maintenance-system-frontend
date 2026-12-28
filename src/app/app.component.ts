import { Component } from '@angular/core';
import {takeUntilDestroyed} from "@angular/core/rxjs-interop";
import {NavigationEnd, Router} from "@angular/router";
import {filter} from "rxjs";
import {WebStorageService} from "./services/web-storage.service";

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {

  protected loggedIn = false

  constructor(router: Router, webStorageService: WebStorageService) {
    router.events
      .pipe(filter(event => event instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => (this.loggedIn = webStorageService.role() !== null))
  }

}
