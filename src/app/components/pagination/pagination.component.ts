import {Component, ElementRef, EventEmitter, Input, Output} from '@angular/core';
import {PAGE_SIZE, pageCount} from "../../utils/page-of";

/** The menu stays on top of the page while scrolling, plus some air */
const MENU_HEIGHT = 84

/**
 * Page buttons below a list. Shows nothing while everything fits on one page:
 *   <li *ngFor="let user of pageOf(shown, page)">
 *   <ms-pagination [total]="shown.length" [(page)]="page" [list]="list"></ms-pagination>
 */
@Component({
  selector: 'ms-pagination',
  templateUrl: './pagination.component.html',
  styleUrls: ['../../styles/page.css', './pagination.component.css']
})
export class PaginationComponent {

  /** Number of rows on all pages together */
  @Input({required: true}) public total! : number
  @Input({required: true}) public page! : number
  /** What the buttons page through. The top of it comes into view after changing the page */
  @Input({required: true}) public list! : HTMLElement
  @Output() public readonly pageChange = new EventEmitter<number>()

  constructor(private readonly host: ElementRef<HTMLElement>) {}

  protected get pages(): number {
    return pageCount(this.total)
  }

  protected get current(): number {
    return Math.min(this.page, this.pages)
  }

  protected get first(): number {
    return (this.current - 1) * PAGE_SIZE + 1
  }

  protected get last(): number {
    return Math.min(this.current * PAGE_SIZE, this.total)
  }

  /** The first, the last and those around the current page; null stands for the pages left out */
  protected get buttons(): (number | null)[] {
    const {pages, current} = this
    const shown = Array.from({length: pages}, (_, index) => index + 1)
      .filter(page => page === 1 || page === pages || Math.abs(page - current) <= 1)
    return shown.flatMap((page, index) => index > 0 && page - shown[index - 1] > 1 ? [null, page] : [page])
  }

  protected goTo(page: number): void {
    this.pageChange.emit(page)
    setTimeout(() => {
      const top = this.list.getBoundingClientRect().top - MENU_HEIGHT
      if (top < 0) window.scrollBy({top, behavior: 'instant'})
      // A button that just got disabled loses the focus, and with it the place of somebody using the keyboard
      if (document.activeElement === document.body) this.host.nativeElement.querySelector<HTMLElement>('[aria-current]')?.focus({preventScroll: true})
    })
  }

}
