import {FormControl, FormGroup} from "@angular/forms";
import {required} from "../validation/validators";

export type ThaiAddress = Record<'postcode' | 'province' | 'district' | 'subdistrict' | 'street', string>

/** A subdistrict with everything it belongs to. Several share one postcode */
export type ThaiArea = Omit<ThaiAddress, 'street'>

export type AddressForm = FormGroup<{[part in keyof ThaiAddress]: FormControl<string>}>

/** The fields that ms-thai-address shows */
export const addressForm = (): AddressForm => new FormGroup({
  postcode: new FormControl('', {nonNullable: true, validators: control =>
    /^\d{5}$/.test(control.value) ? null : {message: 'Enter the 5 digits of the postcode.'}}),
  province: new FormControl('', {nonNullable: true, validators: required('Choose the province.')}),
  district: new FormControl('', {nonNullable: true, validators: required('Choose the district.')}),
  subdistrict: new FormControl('', {nonNullable: true, validators: required('Choose the subdistrict.')}),
  street: new FormControl('', {nonNullable: true, validators: required('Enter the house number and street.')}),
})

/** The whole address in one line, the way it is written on a letter */
export function formatThaiAddress({street, subdistrict, district, province, postcode}: ThaiAddress): string {
  const area = province === 'กรุงเทพมหานคร'
    ? `แขวง${subdistrict} เขต${district} ${province}`
    : `ตำบล${subdistrict} อำเภอ${district} จังหวัด${province}`
  return `${street.trim()} ${area} ${postcode}`
}
