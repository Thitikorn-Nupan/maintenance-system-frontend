import {SocialProvider} from "../services/social-login.service";

/** Everybody in the system. A resident without email exists for the invoices but can not log in yet */
export class User {
  public declare id : number
  public declare fullname : string
  public declare email : string | null
  public declare authorities : 'admin' | 'user'
  public declare gender : string | null
  public declare birthday : Date | null
  public declare phone : string | null
  public declare roomNumber : string | null
  /** The email that still has to be confirmed. Only the list of users has these two */
  public declare pendingEmail? : string
  public declare linkWorksUntil? : string
  /** What they log in with besides an email and password. Only the list of users has it, and only when there is any */
  public declare socials? : SocialProvider[]
}
