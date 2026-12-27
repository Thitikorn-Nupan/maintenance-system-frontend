import {inject} from "@angular/core";
import {CanActivateFn, Router} from "@angular/router";
import {WebStorageService} from "../services/web-storage.service";

/** Lets only a logged in admin through; anyone else gets the login form */
export const adminGuard: CanActivateFn = () => {
  if (inject(WebStorageService).hasAdminSession()) return true
  sessionStorage.removeItem('jwtResponse') // may be expired
  return inject(Router).createUrlTree(['/login'])
}

/** The login form is of no use to someone who is already logged in */
export const loginGuard: CanActivateFn = () =>
  !inject(WebStorageService).hasAdminSession() || inject(Router).createUrlTree(['/home'])
