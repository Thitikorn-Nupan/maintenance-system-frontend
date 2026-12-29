import {AfterViewInit, Component, ElementRef, EventEmitter, Input, OnDestroy, Output, ViewChild} from '@angular/core';

/**
 * Frame of a modal: backdrop, title bar and close button. The content brings its own .body and footer (styles/dialog.css).
 * It never closes by itself. It emits leave, so the content can first ask about unsaved edits and then call close().
 */
@Component({
  selector: 'ms-dialog',
  templateUrl: './dialog.component.html',
  styleUrls: ['../../styles/page.css', './dialog.component.css']
})
export class DialogComponent implements AfterViewInit, OnDestroy {

  @Input({required: true}) public icon! : string
  @Input({required: true}) public heading! : string
  @Input() public subheading = ''
  /** For content like a table that needs more room */
  @Input() public wide = false
  /** The user pressed X or Esc, or clicked outside */
  @Output() public readonly leave = new EventEmitter<void>()
  /** The browser closed the dialog itself */
  @Output() public readonly closed = new EventEmitter<void>()

  @ViewChild('dialog') private dialog! : ElementRef<HTMLDialogElement>
  @ViewChild('title') private title! : ElementRef<HTMLElement>

  ngAfterViewInit(): void {
    this.dialog.nativeElement.showModal()
    document.body.style.overflow = 'hidden'
  }

  ngOnDestroy(): void {
    document.body.style.overflow = ''
  }

  /** Gives focus back to the button that opened the dialog */
  public close(): void {
    this.dialog.nativeElement.close()
  }

  public focusHeading(): void {
    this.title.nativeElement.focus()
  }

  protected onCancel(event: Event): void {
    event.preventDefault()
    this.leave.emit()
  }

  // Must not return false: Angular would cancel the mousedown, and then no field in the dialog could be clicked into
  protected onMousedown(event: Event): void {
    if (event.target === this.dialog.nativeElement) this.leave.emit()
  }

}
