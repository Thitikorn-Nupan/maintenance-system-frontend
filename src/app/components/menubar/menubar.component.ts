import {ChangeDetectorRef, Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {takeUntilDestroyed} from "@angular/core/rxjs-interop";
import {NavigationEnd, Router} from "@angular/router";
import {filter} from "rxjs";
import {User} from "../../entities/user";
import {AccountService} from "../../services/account.service";
import {WebStorageService} from "../../services/web-storage.service";

@Component({
  selector: 'ms-menubar',
  templateUrl: './menubar.component.html',
  styleUrls: ['./menubar.component.css', './menubar-account.css', './menubar-mobile.css']
})
export class MenubarComponent implements OnInit, OnDestroy {

  protected user: User | null = null
  protected tokenExpiry: number | null = null
  protected readonly account = this.accountService.account
  protected mobileMenuOpen = false
  protected openDropdown: 'create' | 'account' | null = null

  @ViewChild('navigation') private navigation!: ElementRef<HTMLElement>
  @ViewChild('menuToggle') private menuToggle!: ElementRef<HTMLButtonElement>

  constructor(private readonly router: Router,
              private readonly webStorageService: WebStorageService,
              private readonly accountService: AccountService,
              private readonly changeDetector: ChangeDetectorRef,
              private readonly element: ElementRef<HTMLElement>) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => {
        this.loadSession()
        this.openDropdown = null
        this.closeMobileMenu()
      })
  }

  ngOnInit(): void {
    this.loadSession()
    // For the photo and the current name. Without them the menu still has the name from the login
    if (this.user) this.accountService.load().subscribe({error: () => {}})
  }

  ngOnDestroy(): void {
    document.body.style.overflow = ''
  }

  protected get isAdmin(): boolean {
    return this.user?.authorities === 'admin'
  }

  protected toggle(dropdown: 'create' | 'account'): void {
    this.openDropdown = this.openDropdown === dropdown ? null : dropdown
  }

  protected openMobileMenu(): void {
    this.mobileMenuOpen = true
    document.body.style.overflow = 'hidden'
    // The drawer must be rendered before it can take focus
    this.changeDetector.detectChanges()
    this.navigation.nativeElement.querySelector<HTMLElement>('.drawer-close')?.focus()
  }

  protected closeMobileMenu(): void {
    if (!this.mobileMenuOpen) return
    this.mobileMenuOpen = false
    this.openDropdown = null
    document.body.style.overflow = ''
    this.menuToggle.nativeElement.focus()
  }

  protected logout(): void {
    this.webStorageService.clearSession()
  }

  @HostListener('window:resize')
  protected onResize(): void {
    if (window.matchMedia('(min-width: 992px)').matches) this.closeMobileMenu()
  }

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: MouseEvent): void {
    const target = event.target as Element
    if (!this.element.nativeElement.contains(target)) {
      this.openDropdown = null
    } else if (target.closest('a')) { // also covers a link to the page already open, which triggers no navigation
      this.openDropdown = null
      this.closeMobileMenu()
    }
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.openDropdown) {
      const dropdown = this.openDropdown
      this.openDropdown = null
      this.navigation.nativeElement.querySelector<HTMLElement>(`[aria-controls="${dropdown}-menu"]`)?.focus()
    } else {
      this.closeMobileMenu()
    }
  }

  /** Keeps Tab inside the open mobile drawer */
  @HostListener('document:keydown.tab', ['$event'])
  @HostListener('document:keydown.shift.tab', ['$event'])
  protected onTab(event: Event): void {
    if (!this.mobileMenuOpen) return
    const controls = this.navigation.nativeElement.querySelectorAll<HTMLElement>('a[href], button')
    const first = controls[0]
    const last = controls[controls.length - 1]
    const backwards = (event as KeyboardEvent).shiftKey
    if (document.activeElement === (backwards ? first : last)) {
      event.preventDefault();
      (backwards ? last : first).focus()
    }
  }

  private loadSession(): void {
    const loggedIn = this.webStorageService.role() !== null
    this.user = loggedIn ? this.webStorageService.getUserFormToken() : null
    this.tokenExpiry = loggedIn ? this.webStorageService.getTokenExpiry() : null
  }

}
