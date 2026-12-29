import {Component, ElementRef, EventEmitter, Input, OnDestroy, Output, ViewChild} from '@angular/core';
import {Observable, Subscription} from "rxjs";
import {AlertService} from "../../alerts/alert.service";
import {readSheets, Sheet} from "../../utils/read-sheets";

const ROWS_SHOWN = 100

/**
 * Previews a PDF or Excel file that the backend makes, with buttons to print and download that same file:
 *   <ms-file-preview kind="PDF" [source]="file" (leave)="..."> choices to show above the preview </ms-file-preview>
 */
@Component({
  selector: 'ms-file-preview',
  templateUrl: './file-preview.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/dialog.css', './file-preview.component.css']
})
export class FilePreviewComponent implements OnDestroy {

  @Input() public kind : 'PDF' | 'Excel' = 'PDF'
  @Input() public leaveLabel = 'Back'
  @Output() public readonly leave = new EventEmitter<void>()

  /** Where the file comes from. Another source shows another file, and null shows none */
  @Input({required: true}) public set source(source: Observable<File> | null) {
    this.loadFrom = source
    this.load()
  }

  @ViewChild('pages', {static: true}) private pages! : ElementRef<HTMLElement>

  protected state : 'empty' | 'loading' | 'ready' | 'no-preview' | 'failed' = 'empty'
  protected file : File | null = null
  protected sheets : Sheet[] = []
  protected sheet? : Sheet
  protected readonly rowsShown = ROWS_SHOWN
  protected printing = false
  /** Phones print from their own PDF viewer after downloading, because a web page there can not print a PDF */
  protected readonly canPrint = navigator.pdfViewerEnabled && matchMedia('(pointer: fine)').matches

  private loadFrom : Observable<File> | null = null
  private request? : Subscription
  private url = ''
  private printFrame? : HTMLIFrameElement

  constructor(private readonly alertService: AlertService,
              private readonly host: ElementRef<HTMLElement>) {}

  ngOnDestroy(): void {
    this.clear()
  }

  protected load(): void {
    this.clear()
    if (!this.loadFrom) return
    this.state = 'loading'
    this.request = this.loadFrom.subscribe({
      next: file => {
        this.file = file
        this.url = URL.createObjectURL(file)
        const shown = (state: 'ready' | 'no-preview') => () => {
          if (this.file === file) this.state = state // unless another file took its place
        }
        (file.type === 'application/pdf' ? this.drawPages(file) : this.showSheets(file)).then(shown('ready'), shown('no-preview'))
      },
      error: () => (this.state = 'failed')
    })
  }

  protected download(): void {
    const link = document.createElement('a')
    link.href = this.url
    link.download = this.file!.name
    link.click()
    this.alertService.success(`${this.kind} download started`, link.download)
  }

  protected print(): void {
    if (this.printFrame) {
      this.printFrame.contentWindow!.print()
      return
    }
    this.printing = true
    const frame = document.createElement('iframe')
    frame.title = 'PDF for printing'
    frame.tabIndex = -1
    frame.style.cssText = 'position: fixed; width: 0; height: 0; border: 0;' // display: none would print a blank page in Firefox
    frame.onload = () => {
      this.printing = false
      frame.contentWindow!.print()
    }
    frame.src = this.url
    this.host.nativeElement.append(frame)
    this.printFrame = frame
  }

  private clear(): void {
    this.request?.unsubscribe()
    URL.revokeObjectURL(this.url)
    this.printFrame?.remove()
    this.printFrame = undefined
    this.printing = false
    this.file = null
    this.sheets = []
    this.sheet = undefined
    this.pages?.nativeElement.replaceChildren()
    this.state = 'empty'
  }

  private async showSheets(file: File): Promise<void> {
    const sheets = await readSheets(file)
    if (this.file !== file) return
    this.sheets = sheets
    this.sheet = sheets[0]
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
      for (let number = 1; number <= pdf.numPages && this.file === file; number++) {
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
        if (this.file === file) this.pages.nativeElement.append(canvas)
      }
    } finally {
      await loading.destroy()
    }
  }

}
