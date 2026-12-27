import {AbstractControl, ValidationErrors, ValidatorFn} from "@angular/forms";

/**
 * The validation rules shared by every form. Each rule carries the message to show, which errorOf() reads:
 *   cost: new FormControl('', {nonNullable: true, validators: positiveNumber})
 *   <p class="error">{{ errorOf(form.controls.cost) }}</p>
 */

/** The message for a field the user has already visited, or '' while there is nothing to tell */
export const errorOf = (control: AbstractControl): string =>
  control.touched ? control.errors?.['message'] ?? '' : ''

const textOf = (control: AbstractControl): string => String(control.value ?? '').trim()

/** Turns "12,900" into 12900 */
export const toNumber = (text: string): number => Number(text.replace(/,/g, ''))

/** Spaces and empty lines alone do not count as an answer */
export const required = (message: string): ValidatorFn => control =>
  textOf(control) ? null : {message}

/** A whole number above 0. The number columns in the database hold up to 10 digits and would silently round anything else */
export const positiveNumber: ValidatorFn = control => {
  const text = textOf(control)
  if (!text) return {message: 'Enter a number.'}
  if (toNumber(text) <= 0) return {message: 'The number must be greater than 0.'}
  return /^\d{1,10}$/.test(text.replace(/,/g, '')) ? null : {message: 'Enter a whole number of up to 10 digits, for example 12900.'}
}

export const email: ValidatorFn = control => {
  const text = textOf(control)
  if (!text) return {message: 'Enter your email.'}
  return /^[^\s@]+@[^\s@]+$/.test(text) ? null : {message: 'Enter a full email, for example name@example.com.'}
}

/** For a form group: the date in the field `end` may not be before the one in `start` */
export const dateOrder = (start: string, end: string): ValidatorFn => (form): ValidationErrors | null => {
  const from = form.get(start)?.value
  const to = form.get(end)?.value
  return from && to && to < from ? {message: 'The end date is before the start date.'} : null
}
