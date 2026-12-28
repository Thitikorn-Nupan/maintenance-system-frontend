import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {map, Observable, shareReplay} from "rxjs";
import {ThaiArea} from "../utils/thai-address";

type Row = [id: string, postcode: string, province: string, district: string, subdistrict: string]

/** Every subdistrict of Thailand. Where the list comes from is in assets/thai-addresses-notice.txt */
@Injectable({
  providedIn: 'root'
})
export class ThaiAreaService {

  /** Loaded once, when the first form needs it. After an error, subscribing again tries again */
  public readonly areas : Observable<ThaiArea[]> = this.http.get<Row[]>('assets/thai-addresses.json').pipe(
    map(rows => rows.map(([, postcode, province, district, subdistrict]) => ({postcode, province, district, subdistrict}))),
    shareReplay(1)
  )

  constructor(private readonly http: HttpClient) {}

}
