import {Problem} from "./problem";

export class Company {
  public declare cid : number
  public declare name : string
  public declare address : string
  public declare cPhone : string
  /** The types of work this company does */
  public declare problems : Problem[]
}
