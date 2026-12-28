import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {ActivatedRoute, Router} from "@angular/router";
import {reasonOf} from "../../alerts/alert.interceptor";
import {User} from "../../entities/user";
import {UserService} from "../../services/user.service";
import {WebStorageService} from "../../services/web-storage.service";
import {matchesSearch} from "../../utils/matches-search";
import {pageOf} from "../../utils/page-of";

/** Everybody in the system: residents, with or without a login, and admins */
@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/records.css']
})
export class UsersComponent implements OnInit {

  protected users : User[] | null = null
  protected loadFailed = false
  protected searchText = ''
  protected page = 1
  protected readonly pageOf = pageOf
  protected userToDelete : User | null = null
  protected deleteError = ''
  protected formOpen = false
  /** The user in the open form; null while adding a new one */
  protected editedUser : User | null = null
  protected readonly userId = (_ : number, user : User) : number => user.id
  private readonly destroyRef = inject(DestroyRef)

  constructor(private readonly router: Router,
              private readonly route: ActivatedRoute,
              private readonly userService: UserService,
              private readonly webStorageService: WebStorageService) {}

  ngOnInit(): void {
    this.loadUsers()
    // "New user" in the menu links to /users?form=new
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      if (params.get('form') === 'new') this.openForm(null)
    })
  }

  protected openForm(user: User | null): void {
    this.editedUser = user
    this.formOpen = true
  }

  protected closeForm(): void {
    this.formOpen = false
    if (this.route.snapshot.queryParamMap.has('form')) {
      this.router.navigate([], {relativeTo: this.route, replaceUrl: true}) // so that a reload does not open the form again
    }
  }

  protected onSaved(): void {
    if (!this.editedUser) {
      this.searchText = ''
      this.page = Infinity // a new user comes last
    }
    this.loadUsers()
  }

  protected loadUsers(): void {
    this.loadFailed = false
    this.userService.getAllUsers().subscribe({
      next: users => (this.users = users),
      error: () => {
        if (this.webStorageService.role()) this.loadFailed = true
        else this.webStorageService.clearSession() // the session ended while the page was open
      }
    })
  }

  protected get visibleUsers(): User[] {
    return this.users!.filter(user => matchesSearch(this.searchText, [user.fullname, user.roomNumber, user.phone, user.email]))
  }

  protected confirmDelete(): void {
    const {id} = this.userToDelete!
    this.userToDelete = null
    this.userService.removeUser(id).subscribe({
      next: () => this.loadUsers(),
      error: response => (this.deleteError = reasonOf(response))
    })
  }

}
