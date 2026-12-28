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
}
