/** A room of the dormitory, with who lives there */
export class Room {
  public declare rid : number
  public declare roomNumber : string
  public declare residents : {id: number, fullname: string}[]
}
