import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {Room} from "../entities/room";
import {alertOn} from "../alerts/alert.interceptor";
import {environment} from "../../environments/environment.development";
import {WebStorageService} from "./web-storage.service";

/** Who lives in a room is set on the user, not on the room */
export type RoomToSave = Omit<Room, 'residents'>

@Injectable({
  providedIn: 'root'
})
export class RoomService {

  private readonly baseUrl = environment.baseUrl+'/room';

  constructor(private http: HttpClient, private webStorageService: WebStorageService) {}

  public getAllRooms(): Observable<Room[]> {
    return this.http.get<Room[]>(`${this.baseUrl}/selectAll`, {headers: this.headers});
  }

  public addRoom(room: Omit<RoomToSave, 'rid'>): Observable<Boolean> {
    return this.http.post<Boolean>(`${this.baseUrl}/insertOne`, room, {context: alertOn(`Room ${room.roomNumber} added`, 'Room not added'), headers: this.headers});
  }

  public editRoom(room: RoomToSave): Observable<Boolean> {
    return this.http.put<Boolean>(`${this.baseUrl}/updateOne`, room, {context: alertOn(`Room ${room.roomNumber} saved`, 'Changes not saved'), headers: this.headers});
  }

  public removeRoom({rid, roomNumber}: Room): Observable<Boolean> {
    return this.http.delete<Boolean>(`${this.baseUrl}/deleteOne?rid=${rid}`, {context: alertOn(`Room ${roomNumber} deleted`, `Room ${roomNumber} not deleted`), headers: this.headers});
  }

  private get headers(): {Authorization: string} {
    return {Authorization: `Bearer ${this.webStorageService.getSession('jwtResponse')?.token}`}
  }

}
