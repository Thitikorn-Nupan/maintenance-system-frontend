import {Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild} from '@angular/core';
import {Subscription} from "rxjs";
import {AlertService} from "../../alerts/alert.service";
import {InvoiceDetailService} from "../../services/invoice-detail.service";

/** Previews the PDF that the backend makes for an invoice, with buttons to print and download that same file */
@Component({
  selector: 'ms-invoice-pdf',
  templateUrl: './invoice-pdf.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/dialog.css', './invoice-pdf.component.css']
})
export class InvoicePdfComponent implements OnInit, OnDestroy {

  @Input({required: true}) public ivId! : number
  @Output() public readonly back = new EventEmitter<void>()

  @ViewChild('pages', {static: true}) private pages! : ElementRef<HTMLElement>

  protected state : 'loading' | 'ready' | 'no-preview' | 'failed' = 'loading'
  protected file : File | null = null
  protected printing = false
  /** Phones print from their own PDF viewer after downloading, because a web page there can not print a PDF */
  protected readonly canPrint = navigator.pdfViewerEnabled && matchMedia('(pointer: fine)').matches

  private request? : Subscription
  private url = ''
  private printFrame? : HTMLIFrameElement
  private destroyed = false

  constructor(private readonly invoiceDetailService: InvoiceDetailService,
              private readonly alertService: AlertService,
              private readonly host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.load()
  }

  ngOnDestroy(): void {
    this.destroyed = true
    this.request?.unsubscribe()
    URL.revokeObjectURL(this.url)
  }

  protected load(): void {
    this.state = 'loading'
    this.request = this.invoiceDetailService.getInvoicePdf(this.ivId).subscribe({
      next: file => {
        this.file = file
        this.url = URL.createObjectURL(file)
        this.drawPages(file).then(
          () => (this.state = 'ready'),
          () => (this.state = 'no-preview')
        )
      },
      error: () => (this.state = 'failed')
    })
  }

  protected download(): void {
    const link = document.createElement('a')
    link.href = this.url
    link.download = this.file!.name
    link.click()
    this.alertService.success('PDF download started', link.download)
  }

  protected print(): void {
    if (this.printFrame) {
      this.printFrame.contentWindow!.print()
      return
    }
    this.printing = true
    const frame = document.createElement('iframe')
    frame.title = 'Invoice PDF for printing'
    frame.tabIndex = -1
    frame.style.cssText = 'position: fixed; width: 0; height: 0; border: 0;' // display: none would print a blank page in Firefox
    frame.onload = () => {
      this.printing = false
      this.printFrame = frame
      frame.contentWindow!.print()
    }
    frame.src = this.url
    this.host.nativeElement.append(frame)
  }

  /** Draws the pages itself, because Android browsers can not show a PDF inside a page */
  private async drawPages(file: File): Promise<void> {
    // Loaded only when a preview is opened. With the worker module present pdf.js needs no separate worker file on the server
    const [pdfjs, worker] = await Promise.all([
      import('pdfjs-dist/legacy/build/pdf.mjs'),
      // @ts-ignore the package has no types for it
      import('pdfjs-dist/legacy/build/pdf.worker.mjs')
    ]);
    (globalThis as any).pdfjsWorker = worker
    const loading = pdfjs.getDocument({data: await file.arrayBuffer()})
    try {
      const pdf = await loading.promise
      for (let number = 1; number <= pdf.numPages && !this.destroyed; number++) {
        const page = await pdf.getPage(number)
        const width = page.getViewport({scale: 1}).width
        const sharpness = Math.max(devicePixelRatio, 2) // stays readable when pinched larger on a phone
        const viewport = page.getViewport({scale: this.pages.nativeElement.clientWidth / width * sharpness})
        const canvas = document.createElement('canvas')
        canvas.width = viewport.width
        canvas.height = viewport.height
        canvas.setAttribute('role', 'img')
        canvas.setAttribute('aria-label', `Page ${number} of ${pdf.numPages}`)
        await page.render({canvasContext: canvas.getContext('2d')!, viewport}).promise
        this.pages.nativeElement.append(canvas)
      }
    } finally {
      await loading.destroy()
    }
  }

}
