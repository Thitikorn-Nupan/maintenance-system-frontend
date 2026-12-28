import {Company} from "./company";
import {Problem} from "./problem";
import {User} from "./user";

export class InvoiceDetail {
  public declare ivId : number
  public declare cost : number
  public declare description : string
  public declare dateStart : Date
  public declare dateEnd : Date
  public declare company : Company
  public declare problem : Problem
  public declare user : User
  public declare uid : number
  public declare cid : number
  public declare pid : number


}
