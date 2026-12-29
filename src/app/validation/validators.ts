import {formatDate} from "@angular/common";
import {AbstractControl, ValidationErrors, ValidatorFn} from "@angular/forms";

/**
 * The validation rules shared by every form. Each rule carries the message to show, which errorOf() reads:
 *   cost: new FormControl('', {nonNullable: true, validators: positiveNumber})
 *   <p class="error">{{ errorOf(form.controls.cost) }}</p>
 */

/** Finds the first field to correct. The date and dropdown fields are components, with the real field inside */
export const INVALID_FIELD = 'input.ng-invalid, textarea.ng-invalid, ms-date.ng-invalid input, ms-select.ng-invalid button'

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

export const newPassword: ValidatorFn = control =>
  textOf(control).length >= 8 ? null : {message: 'Use at least 8 characters.'}

// The database column holds 10 characters
export const roomNumber: ValidatorFn = control => {
  const text = textOf(control)
  if (!text) return {message: 'Enter the room number.'}
  return text.length <= 10 ? null : {message: 'Use up to 10 characters, for example 7/16.'}
}

/** Phone numbers may be typed with dashes, and are saved without */
export const phoneDigits = (phone: string): string => phone.replace(/[\s-]/g, '')

export const phoneNumber: ValidatorFn = control =>
  /^\d{9,10}$/.test(phoneDigits(textOf(control))) ? null : {message: 'Enter a phone number of 9 or 10 digits.'}

/** 0812345678 as 081-234-5678, also while it is still being typed */
export const formatPhone = (phone: string): string =>
  phoneDigits(phone).replace(/^(\d{3})(\d)/, '$1-$2').replace(/^(\d{3}-\d{3})(\d)/, '$1-$2')

/** For a field with msTyping="phone" */
export const mobilePhone: ValidatorFn = control =>
  /^0\d{9}$/.test(phoneDigits(textOf(control))) ? null : {message: 'Enter 10 digits that start with 0.'}

export const today = (): string => formatDate(new Date(), 'yyyy-MM-dd', 'en-US')

export const pastDate: ValidatorFn = control =>
  control.value && control.value <= today() ? null : {message: 'Choose a date that is not in the future.'}

/** The rule only counts once something is filled in */
export const optional = (rule: ValidatorFn): ValidatorFn => control => textOf(control) ? rule(control) : null

/** For a form group: the date in the field `end` may not be before the one in `start` */
export const dateOrder = (start: string, end: string): ValidatorFn => (form): ValidationErrors | null => {
  const from = form.get(start)?.value
  const to = form.get(end)?.value
  return from && to && to < from ? {message: 'The end date is before the start date.'} : null
}
