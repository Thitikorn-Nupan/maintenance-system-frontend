import {Component, computed, OnDestroy, OnInit} from '@angular/core';
import {AlertService} from "./alert.service";

/** Draws the current alert at the top of the screen. Placed once in the app and once in every dialog */
@Component({
  selector: 'ms-alerts',
  templateUrl: './alerts.component.html',
  styleUrl: './alerts.component.css'
})
export class AlertsComponent implements OnInit, OnDestroy {

  /** Zero or one alert; a list, so that each new alert is a new element that screen readers announce */
  protected readonly alerts = computed(() => {
    const alert = this.alertService.alert()
    return alert && this.alertService.outlets().at(-1) === this ? [alert] : []
  })

  constructor(protected readonly alertService: AlertService) {}

  // Later, because the outlet that has to give way was already checked in this round of change detection
  ngOnInit(): void {
    queueMicrotask(() => this.alertService.outlets.update(outlets => [...outlets, this]))
  }

  ngOnDestroy(): void {
    queueMicrotask(() => this.alertService.outlets.update(outlets => outlets.filter(outlet => outlet !== this)))
  }

}
