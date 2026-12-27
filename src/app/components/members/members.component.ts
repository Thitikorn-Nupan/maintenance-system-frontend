import {Component, OnInit} from '@angular/core';
import {Member} from "../../entities/member";
import {Router} from "@angular/router";
import {MemberService} from "../../services/member.service";
import {WebStorageService} from "../../services/web-storage.service";
import {User} from "../../entities/user";

@Component({
  selector: 'app-members',
  templateUrl: './members.component.html',
  styleUrl: './members.component.css'
})
export class MembersComponent implements OnInit {

  protected declare user : User | null
  protected declare members: Member[];
  // ** Popup
  protected iconMode : 'WARN' | 'ERROR' | 'SUCCESS' = 'WARN';
  public visible : boolean = false;
  protected headerTitle : string = 'Login Failed';
  protected body! : string;

  constructor(private readonly router: Router,
              private readonly memberService: MemberService,
              private readonly webStorageService: WebStorageService) {}

  ngOnInit(): void {
    if (this.webStorageService.getUserFormToken() === null) { // case user still logged in
      this.visible = true
      this.headerTitle = 'Warning Authentication';
      this.iconMode = 'WARN'
      this.body = 'You are not allow here!'
    } else {
      this.user = this.webStorageService.getUserFormToken()
    }
    this.loadMembers()
  }

  private loadMembers(): void {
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
