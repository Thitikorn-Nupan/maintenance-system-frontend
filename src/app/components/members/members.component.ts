import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {Member} from "../../entities/member";
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {ActivatedRoute, Router} from "@angular/router";
import {MemberService} from "../../services/member.service";
import {WebStorageService} from "../../services/web-storage.service";
import {matchesSearch} from "../../utils/matches-search";
import {User} from "../../entities/user";

@Component({
  selector: 'app-members',
  templateUrl: './members.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/records.css']
})
export class MembersComponent implements OnInit {

  protected declare user : User | null
  protected declare members : Member[]
  protected searchText : string = ''
  protected memberToDelete : Member | null = null
  protected formOpen = false
  /** The member in the open form; null while adding a new one */
  protected editedMember : Member | null = null
  private readonly destroyRef = inject(DestroyRef)
  protected readonly memberId = (_ : number, member : Member) : number => member.mid
  // ** Popup
  protected iconMode : 'WARN' | 'ERROR' | 'SUCCESS' = 'WARN';
  public visible : boolean = false;
  protected headerTitle : string = 'Login Failed';
  protected body! : string;

  constructor(private readonly router: Router,
              private readonly route: ActivatedRoute,
              private readonly memberService: MemberService,
              private readonly webStorageService: WebStorageService) {}

  ngOnInit(): void {
    if (this.webStorageService.getUserFormToken() === null) { // case user still logged in
      this.visible = true
      this.headerTitle = 'Warning Authentication';
      this.iconMode = 'WARN'
      this.body = 'You are not allow here!'
      return // the API needs a token, and the popup sends the user to login
    } else {
      this.user = this.webStorageService.getUserFormToken()
    }
    this.loadMembers()
    // "New member" in the menu links to /members?form=new
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      if (params.get('form') === 'new' && this.user?.authorities === 'admin') this.openForm(null)
    })
  }

  protected openForm(member: Member | null): void {
    this.editedMember = member
    this.formOpen = true
  }

  protected closeForm(): void {
    this.formOpen = false
    if (this.route.snapshot.queryParamMap.has('form')) {
      this.router.navigate([], {relativeTo: this.route, replaceUrl: true}) // so that a reload does not open the form again
    }
  }

  protected loadMembers(): void {
    this.memberService.getAllMembers().subscribe(
      (members : Member[]) => (this.members = members),
      (responseError) => {
        this.visible = true
        this.headerTitle = 'Error Loading Member';
        this.iconMode = 'ERROR'
        this.body = responseError['error']['detail']
      })
  }


  protected onDeleteClicked(mid: number): void {
    this.memberService.removeMember(mid).subscribe((res : any) => {
      if (res) {
        this.loadMembers()
      }
    }, (responseError) : void => {
      this.visible = true
      this.headerTitle = 'Error Deleting Member';
      this.iconMode = 'ERROR'
      this.body = responseError['error']['detail']
      // alert(`Failed delete member cause ${responseError.error['detail']}`);
      // this.router.navigate(['/login']).then(() => (this.webStorageService.clearSession()));
    })
  }

  protected get visibleMembers() : Member[] {
    return this.members.filter(member => matchesSearch(this.searchText, [member.fullname, member.roomNumber, member.mPhone]))
  }

  protected confirmDelete() : void {
    const id = this.memberToDelete!.mid
    this.memberToDelete = null
    this.onDeleteClicked(id)
  }

  protected setCloseEvent() : void {
    this.visible = false;
    this.processEvent()
  }

  protected setOkEvent() : void {
    this.visible = false;
    this.processEvent()
  }

  private processEvent(): void {
    if (this.headerTitle ==='Warning Authentication') {
      this.router.navigate(['login']).then(() => (this.webStorageService.clearSession()))
    }
    else if (this.headerTitle ==='Error Loading Member' || this.headerTitle ==='Error Deleting Member'){
      this.router.navigate(['/login']).then(() => (this.webStorageService.clearSession()));
    }
  }
}
