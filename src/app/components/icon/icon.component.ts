import {Component, Input} from '@angular/core';

@Component({
  selector: 'ms-icon',
  templateUrl: './icon.component.html',
  styles: [`:host { display: inline-flex; flex: 0 0 20px; width: 20px; height: 20px; }
    svg { width: 100%; height: 100%; }`]
})
export class IconComponent {
  @Input() name = '';
}
