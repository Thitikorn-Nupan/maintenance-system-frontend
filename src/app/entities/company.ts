import {Problem} from "./problem";

export class Company {
  public declare cid : number
  public declare name : string
  /** The whole address in one line */
  public declare address : string
  /** The same address in parts. All of them are null for a company from before these existed */
  public declare street : string | null
  public declare subdistrict : string | null
  public declare district : string | null
  public declare province : string | null
  public declare postcode : string | null
  public declare cPhone : string
  /** The types of work this company does */
  public declare problems : Problem[]
}
