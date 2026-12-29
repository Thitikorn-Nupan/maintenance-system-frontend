import {Directive, ElementRef, HostListener, Input} from '@angular/core';
import {NgControl} from "@angular/forms";
import {formatPhone} from "./validators";

const PHONE_DIGITS = 10

/** Single spaces and single line breaks only. A line break also takes the place of the spaces around it */
const collapse = (text: string): string =>
  text.replace(/[^\S\n]+/g, ' ').replace(/ ?\n\s*/g, '\n')

/**
 * Keeps the space bar and Enter from filling a field with nothing. Put it on every field the user types in:
 *   msTyping="words"      single spaces between words, no empty lines (names, descriptions)
 *   msTyping="no-spaces"  no spaces at all (numbers, email, password)
 *   msTyping="phone"      up to 10 digits, shown as 081-234-5678
 */
@Directive({
  selector: 'input[msTyping], textarea[msTyping]'
})
export class TypingDirective {

  @Input({required: true}) public msTyping! : 'words' | 'no-spaces' | 'phone'

  constructor(private readonly host: ElementRef<HTMLInputElement | HTMLTextAreaElement>,
              private readonly control: NgControl) {}

  @HostListener('input', ['$event'])
  protected onInput(event: Event): void {
    // Changing the text while a phone keyboard is still composing a word would break the word
    if (!(event as InputEvent).isComposing) this.clean()
  }

  @HostListener('compositionend')
  protected clean(): void {
    const field = this.host.nativeElement
    const caret = field.selectionStart ?? field.value.length
    let before = field.value.slice(0, caret)
    let after = field.value.slice(caret)
    if (this.msTyping === 'phone') {
      before = before.replace(/^\s*\+66[\s-]*0?/, '0').replace(/\D/g, '') // how a phone fills in its own number
      after = after.replace(/\D/g, '').slice(0, PHONE_DIGITS)
      // A digit too many is the one just typed, not the last one of the number
      before = before.slice(0, PHONE_DIGITS - after.length)
      const phone = formatPhone(before + after)
      before = formatPhone(before)
      after = phone.slice(before.length)
    } else if (this.msTyping === 'no-spaces') {
      before = before.replace(/\s/g, '')
      after = after.replace(/\s/g, '')
    } else {
      // The two sides are cleaned apart, so that one empty line can stay where the user is about to type
      before = collapse(before).trimStart()
      after = collapse(after)
      if (!before || /\s$/.test(before)) after = after.replace(/^ /, '')
    }
    if (before + after === field.value) return
    this.control.control!.setValue(before + after)
    field.setSelectionRange(before.length, before.length)
  }

  @HostListener('blur')
  protected tidy(): void {
    const {value} = this.host.nativeElement
    const tidied = collapse(value).trim()
    if (tidied !== value) this.control.control!.setValue(tidied)
  }

  /** Holding Enter would submit the form again and again */
  @HostListener('keydown.enter', ['$event'])
  protected onEnter(event: Event): void {
    if ((event as KeyboardEvent).repeat) event.preventDefault()
  }

}
