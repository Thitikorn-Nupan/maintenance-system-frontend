import {Component, OnInit} from '@angular/core';
import {Member} from "../../entities/member";
import {Payload} from "../../entities/payload";
import {MemberService} from "../../services/member.service";
import {ActivatedRoute, Router} from "@angular/router";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {User} from "../../entities/user";
import {WebStorageService} from "../../services/web-storage.service";

@Component({
  selector: 'app-member-add',
  templateUrl: './member-add.component.html',
  styleUrl: './member-add.component.css'
})
export class MemberAddComponent implements OnInit{
  protected declare form: FormGroup;
  protected declare member: Member
  protected declare user : User | null
  protected declare payload: Payload | null
  // ** Popup
  protected iconMode : 'WARN' | 'ERROR' | 'SUCCESS' = 'WARN';
  public visible : boolean = false;
  protected headerTitle : string = 'Login Failed';
  protected body! : string;


  constructor(private readonly memberService: MemberService,
              private readonly router: Router ,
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
  }


  protected save() : void {
    if (this.form.valid) {
      this.member = new Member()
      const values = this.form.value;
      this.member.birthday = values.birthday;
      this.member.mPhone = values.mPhone;
      this.member.gender = values.gender;
      this.member.roomNumber = values.roomNumber;
      this.member.fullname = values.fullname;
      this.memberService.addMember(this.member).subscribe((res)=>{
        if (res) {
          this.visible = true
          this.headerTitle ='Created Successfully'
          this.iconMode = 'SUCCESS'
          this.body = 'Created Successfully'
        }
      },(responseError) => {
        this.visible = true
        this.headerTitle = 'Error Created'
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
    else if (this.headerTitle ==='Created Successfully' ){
      this.router.navigate(['/members']);
    }
  }
}
