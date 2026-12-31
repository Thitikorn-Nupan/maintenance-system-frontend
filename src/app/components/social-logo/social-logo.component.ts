import {Component, Input} from '@angular/core';
import {SocialProvider} from "../../services/social-login.service";

/** Their own logos, in their own colors. Not in ms-icon, because those take the color of the text */
@Component({
  selector: 'ms-social-logo',
  templateUrl: './social-logo.component.html',
  styles: [`:host { display: inline-flex; flex: none; width: 22px; height: 22px; }
    svg { width: 100%; height: 100%; }`]
})
export class SocialLogoComponent {
  @Input({required: true}) public provider! : SocialProvider
}
