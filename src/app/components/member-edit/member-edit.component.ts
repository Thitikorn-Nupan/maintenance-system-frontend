import {Component, OnInit} from '@angular/core';
import {Member} from "../../entities/member";
import {MemberService} from "../../services/member.service";
import {ActivatedRoute, Router} from "@angular/router";
import {User} from "../../entities/user";
import {WebStorageService} from "../../services/web-storage.service";
import {FormControl, FormGroup, Validators} from "@angular/forms";

@Component({
  selector: 'app-member-edit',
  templateUrl: './member-edit.component.html',
  styleUrl: './member-edit.component.css'
})
export class MemberEditComponent implements OnInit {
  protected declare form: FormGroup;
  protected declare user : User | null
  protected declare member: Member
  // ** Popup
  protected iconMode : 'WARN' | 'ERROR' | 'SUCCESS'= 'WARN';
  public visible : boolean = false;
  protected headerTitle : string = 'Login Failed';
  protected body! : string;

  constructor(private readonly memberService: MemberService,
              private readonly activatedRoute: ActivatedRoute,
              private readonly router: Router,
              private readonly webStorageService: WebStorageService) {
  }

  ngOnInit(): void {
    if (this.webStorageService.getUserFormToken() === null) { // case user still logged in
      this.visible = true
      this.headerTitle = 'Warning Authentication';
      this.iconMode = 'WARN'
      this.body = 'You are not allow here!'
    } else {
      this.form = new FormGroup({
        fullname : new FormControl(null,[Validators.required]),
        gender : new FormControl(null,[Validators.required]),
        mPhone : new FormControl(null,[Validators.required]),
        roomNumber : new FormControl(null,[Validators.required]),
        birthday : new FormControl(null,[Validators.required]),
      })
      this.user = this.webStorageService.getUserFormToken()
    }

    this.activatedRoute.queryParams.subscribe((params : any) => {
      this.memberService.getMember(Number(params['mid'])).subscribe(
        (member : Member) : void => {
          this.member = member
          this.form.patchValue({
            gender: member.gender,
            birthday : member.birthday,
            mPhone : member.mPhone,
            roomNumber: member.roomNumber,
            fullname : member.fullname,
          })
        },
        (responseError) :void => {
          this.visible = true
          this.headerTitle = 'Error Loading Member';
          this.iconMode = 'ERROR'
          this.body = responseError['error']['detail']
      })
    })

  }

  protected edit(): void {
    if (this.form.valid) {
      const values = this.form.value;
      const  member: Member = new Member()
      member.mid = this.member.mid;
      member.gender = values.gender;
      member.birthday = values.birthday;
      member.mPhone = values.mPhone;
      member.roomNumber = values.roomNumber;
      member.fullname = values.fullname;
      this.memberService.editMember(member).subscribe((res)=>{
        if (res) {
          this.router.navigate(['/members'])
        }
      },(responseError) => {
        this.visible = true
        this.headerTitle ='Error Editing Member'
        this.iconMode = 'ERROR'
        this.body = responseError['error']['message']
      })
    } else {
      this.visible = true
      this.headerTitle ='Warning Validation'
      this.iconMode = 'WARN'
      this.body = 'Input Invalid'
    }
  }

  protected setCloseEvent() : void{
    this.visible = false;
    this.processEvent()
  }

  protected setOkEvent(): void {
    this.visible = false;
    this.processEvent()

  }

  private processEvent(): void {
    if (this.headerTitle ==='Warning Authentication') {
      this.router.navigate(['login']).then(() => (this.webStorageService.clearSession()))
    }
    else if (this.headerTitle ==='Error Loading Member' ){
      this.router.navigate(['/login']).then(() => (this.webStorageService.clearSession()));
    }
  }
}
