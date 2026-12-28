import {inject} from "@angular/core";
import {CanActivateFn, Router} from "@angular/router";
import {Role, WebStorageService} from "../services/web-storage.service";

/** Opens a page only for these roles. Another role goes to its own first page, and a visitor to the login form */
export const allow = (...roles: Role[]): CanActivateFn => () => {
  const storage = inject(WebStorageService)
  const role = storage.role()
  if (role && roles.includes(role)) return true
  if (!role) storage.endSession() // may be expired
  return inject(Router).createUrlTree([role ? storage.startPage() : '/login'])
}

/** The login and sign up forms are of no use to someone who is already logged in */
export const visitorOnly: CanActivateFn = () => {
  const storage = inject(WebStorageService)
  return !storage.role() || inject(Router).createUrlTree([storage.startPage()])
}
