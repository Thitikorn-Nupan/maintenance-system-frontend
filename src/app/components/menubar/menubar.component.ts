import {Component, OnInit} from '@angular/core';
import {Router} from "@angular/router";
import {User} from "../../entities/user";
import {JwtResponse} from "../../entities/register/jwt-response";
import {WebStorageService} from "../../services/web-storage.service";

@Component({
  selector: 'ms-menubar',
  templateUrl: './menubar.component.html',
  styleUrl: './menubar.component.css'
})
export class MenubarComponent implements OnInit {

  // protected declare payload : Payload | null ;
  protected declare user : User | null
  protected declare jwtResponse: JwtResponse;

  constructor(private readonly router: Router,
              private readonly webStorageService: WebStorageService,) {}

  ngOnInit(): void {
    this.user = this.webStorageService.getUserFormToken()
    this.jwtResponse = this.webStorageService.getSession("jwtResponse");
    if (this.jwtResponse === null) {
      this.jwtResponse = new JwtResponse()
      this.jwtResponse.token = ''
    }
  }

  protected logout() : void {
    this.router.navigate(['home']).then(() => (this.webStorageService.clearSession()));
  }

}
