import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {ActivatedRoute, Router} from "@angular/router";
import {User} from "../../entities/user";
import {titleOf} from "../../services/social-login.service";
import {UserService} from "../../services/user.service";
import {WebStorageService} from "../../services/web-storage.service";
import {matchesSearch} from "../../utils/matches-search";
import {pageOf} from "../../utils/page-of";

type GroupName = 'Administrators' | 'With login' | 'Invited' | 'No login yet'

/** The filter buttons above the table. Everybody is in exactly one group */
const GROUPS : {name: GroupName, icon: string}[] = [
  {name: 'Administrators', icon: 'shield'},
  {name: 'With login', icon: 'key'},
  {name: 'Invited', icon: 'mail'},
  {name: 'No login yet', icon: 'user'}
]

const groupOf = (user: User): GroupName =>
  user.authorities === 'admin' ? 'Administrators' : user.email || user.socials ? 'With login' : user.pendingEmail ? 'Invited' : 'No login yet'

/** Everybody in the system: residents, with or without a login, and admins */
@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/table.css', '../../styles/list.css', './users.component.css']
})
export class UsersComponent implements OnInit {

  protected users : User[] | null = null
  protected loadFailed = false
  protected searchText = ''
  protected page = 1
  protected readonly pageOf = pageOf
  protected groups : {name: GroupName, icon: string, count: number}[] = []
  protected selectedGroup : GroupName | null = null
  /** The user that was just added, who stands out in the table */
  protected newId : number | null = null
  protected userToDelete : User | null = null
  protected formOpen = false
  /** The user in the open form, which only shows an administrator; null while adding a new one */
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

  protected loadUsers(afterCreate = false): void {
    this.loadFailed = false
    this.userService.getAllUsers().subscribe({
      next: users => {
        this.users = users
        this.groups = GROUPS
          .map(({name, icon}) => ({name, icon, count: users.filter(user => groupOf(user) === name).length}))
          .filter(group => group.count > 0)
        // The last user of the selected group may just have been changed or deleted
        if (!this.groups.some(group => group.name === this.selectedGroup)) this.selectedGroup = null
        if (afterCreate) {
          this.clearFilters()
          this.newId = Math.max(...users.map(user => user.id))
        }
      },
      error: () => {
        if (this.webStorageService.role()) this.loadFailed = true
        else this.webStorageService.clearSession() // the session ended while the page was open
      }
    })
  }

  /** What is going on with the email of somebody who still has to confirm one */
  protected emailStatus({email, pendingEmail, linkWorksUntil}: User): string {
    if (email) return `Changing to ${pendingEmail}`
    return new Date(linkWorksUntil!).getTime() < Date.now() ? 'Invitation expired' : 'Invited, not confirmed yet'
  }

  protected socialsOf({socials}: User): string {
    return (socials ?? []).map(titleOf).join(' and ')
  }

  protected get visibleUsers(): User[] {
    return this.users!.filter(user =>
      (this.selectedGroup === null || groupOf(user) === this.selectedGroup)
      && matchesSearch(this.searchText, [user.fullname, user.roomNumber, user.phone, user.email, user.pendingEmail]))
  }

  protected selectGroup(name: GroupName | null): void {
    this.selectedGroup = name
    this.page = 1
  }

  protected clearFilters(): void {
    this.searchText = ''
    this.page = 1
    this.selectedGroup = null
  }

  protected confirmDelete(): void {
    const user = this.userToDelete!
    this.userToDelete = null
    this.userService.removeUser(user).subscribe({
      next: () => this.loadUsers(),
      error: () => {} // the alert tells what went wrong
    })
  }

}
