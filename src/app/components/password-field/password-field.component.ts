import {Component, Input} from '@angular/core';
import {FormControl} from "@angular/forms";
import {errorOf} from "../../validation/validators";

/** Password input with its label, its message and a button that shows what was typed */
@Component({
  selector: 'ms-password-field',
  templateUrl: './password-field.component.html',
  styleUrls: ['../../styles/form.css', './password-field.component.css']
})
export class PasswordFieldComponent {

  @Input({required: true}) public control! : FormControl<string>
  @Input({required: true}) public fieldId! : string
  @Input({required: true}) public autocomplete! : 'current-password' | 'new-password'
  @Input() public label = 'Password'
  @Input() public hint = ''

  protected visible = false
  protected readonly errorOf = errorOf

}
