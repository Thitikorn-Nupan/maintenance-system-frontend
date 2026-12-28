import {Component, DestroyRef, ElementRef, inject, Input, OnInit} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {ThaiAreaService} from "../../services/thai-area.service";
import {AddressForm, formatThaiAddress, ThaiArea} from "../../utils/thai-address";
import {Option} from "../select/select.component";
import {errorOf} from "../../validation/validators";

/** More would be a long way to scroll. Typing the rest of the postcode narrows them down */
const MAX_SUGGESTIONS = 40

/**
 * Fields of an address in Thailand. Typing a postcode offers its areas, and choosing one fills in the rest.
 * Choosing province, district and subdistrict by hand fills in the postcode.
 */
@Component({
  selector: 'ms-thai-address',
  templateUrl: './thai-address.component.html',
  styleUrls: ['../../styles/form.css', './thai-address.component.css']
})
export class ThaiAddressComponent implements OnInit {

  @Input({required: true}) public form! : AddressForm

  protected areas : ThaiArea[] = []
  protected loadFailed = false
  protected provinces : Option[] = []
  protected districts : Option[] = []
  protected subdistricts : Option[] = []
  /** The areas whose postcode starts with what was typed */
  protected matches : ThaiArea[] = []
  protected suggestions : ThaiArea[] = []
  protected listOpen = false
  /** The suggestion the arrow keys are on */
  protected active = -1
  protected readonly errorOf = errorOf
  private readonly destroyRef = inject(DestroyRef)

  constructor(private readonly areaService: ThaiAreaService,
              private readonly host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.updateChoices())
    this.loadAreas()
  }

  protected loadAreas(): void {
    this.loadFailed = false
    this.areaService.areas.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: areas => {
        this.areas = areas
        this.provinces = namesOf(areas, 'province')
        this.updateChoices()
      },
      error: () => (this.loadFailed = true)
    })
  }

  protected get postcodeHint(): string {
    const {postcode, subdistrict} = this.form.getRawValue()
    if (postcode.length < 5 || subdistrict || !this.areas.length) return ''
    return this.matches.length
      ? 'Several areas share this postcode. Choose the right one.'
      : 'This postcode is not in the list. Check it, or choose the province, district and subdistrict below.'
  }

  protected get summary(): string {
    return this.form.valid ? formatThaiAddress(this.form.getRawValue()) : ''
  }

  protected onPostcode(input: HTMLInputElement): void {
    const postcode = input.value.replace(/\D/g, '').slice(0, 5)
    this.form.patchValue({postcode, province: '', district: '', subdistrict: ''})
    this.active = -1
    this.listOpen = true
    if (postcode.length === 5 && this.matches.length === 1) this.choose(this.matches[0])
  }

  protected choose(area: ThaiArea): void {
    this.form.patchValue(area)
    this.form.markAsDirty()
    this.listOpen = false
    this.active = -1
  }

  protected isChosen({province, district, subdistrict}: ThaiArea): boolean {
    const chosen = this.form.getRawValue()
    return chosen.subdistrict === subdistrict && chosen.district === district && chosen.province === province
  }

  protected onProvince(): void {
    this.form.patchValue({district: '', subdistrict: '', postcode: ''})
  }

  protected onDistrict(): void {
    this.form.patchValue({subdistrict: '', postcode: ''})
  }

  protected onSubdistrict(): void {
    const area = this.subdistricts.find(({value}) => value === this.form.value.subdistrict)
    this.form.patchValue({postcode: area?.note ?? ''})
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.listOpen && this.suggestions.length) {
      event.preventDefault()
      event.stopPropagation() // closes the list only, not the dialog around it
      this.listOpen = false
    } else if (event.key === 'Enter' && this.listOpen && this.suggestions[this.active]) {
      event.preventDefault() // does not submit the form yet
      this.choose(this.suggestions[this.active])
    } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && this.suggestions.length) {
      event.preventDefault()
      this.listOpen = true
      const {length} = this.suggestions
      this.active = event.key === 'ArrowDown' ? (this.active + 1) % length : (Math.max(this.active, 0) - 1 + length) % length
      setTimeout(() => this.host.nativeElement.querySelector(`#area-${this.active}`)?.scrollIntoView({block: 'nearest'}))
    }
  }

  private updateChoices(): void {
    const {postcode, province, district} = this.form.getRawValue()
    this.districts = namesOf(this.areas.filter(area => area.province === province), 'district')
    this.subdistricts = this.areas
      .filter(area => area.province === province && area.district === district)
      .map(area => ({value: area.subdistrict, label: area.subdistrict, note: area.postcode}))
      .sort(byLabel)
    this.matches = postcode.length >= 2 ? this.areas.filter(area => area.postcode.startsWith(postcode)) : []
    this.suggestions = postcode.length === 5 ? this.matches : this.matches.slice(0, MAX_SUGGESTIONS)
  }

}

const byLabel = (a: Option, b: Option): number => a.label.localeCompare(b.label, 'th')

const namesOf = (areas: ThaiArea[], part: 'province' | 'district'): Option[] =>
  [...new Set(areas.map(area => area[part]))].map(name => ({value: name, label: name})).sort(byLabel)
