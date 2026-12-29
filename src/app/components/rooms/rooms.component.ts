import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {ActivatedRoute, Router} from "@angular/router";
import {Room} from "../../entities/room";
import {RoomService} from "../../services/room.service";
import {WebStorageService} from "../../services/web-storage.service";
import {matchesSearch} from "../../utils/matches-search";
import {pageOf} from "../../utils/page-of";

type GroupName = 'Occupied' | 'Empty'

/** The filter buttons above the table. Every room is in exactly one group */
const GROUPS : {name: GroupName, icon: string}[] = [
  {name: 'Occupied', icon: 'users'},
  {name: 'Empty', icon: 'door'}
]

const groupOf = (room: Room): GroupName => room.residents.length ? 'Occupied' : 'Empty'

/** The rooms of the dormitory. The user form offers the ones that are here */
@Component({
  selector: 'app-rooms',
  templateUrl: './rooms.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/table.css', '../../styles/list.css', './rooms.component.css']
})
export class RoomsComponent implements OnInit {

  protected rooms : Room[] | null = null
  protected loadFailed = false
  protected searchText = ''
  protected page = 1
  protected readonly pageOf = pageOf
  protected groups : {name: GroupName, icon: string, count: number}[] = []
  protected selectedGroup : GroupName | null = null
  /** The room that was just added, which stands out in the table */
  protected newId : number | null = null
  protected roomToDelete : Room | null = null
  protected formOpen = false
  /** The room in the open form; null while adding a new one */
  protected editedRoom : Room | null = null
  protected readonly roomId = (_ : number, room : Room) : number => room.rid
  private readonly destroyRef = inject(DestroyRef)

  constructor(private readonly router: Router,
              private readonly route: ActivatedRoute,
              private readonly roomService: RoomService,
              private readonly webStorageService: WebStorageService) {}

  ngOnInit(): void {
    this.loadRooms()
    // "New room" in the menu links to /rooms?form=new
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      if (params.get('form') === 'new') this.openForm(null)
    })
  }

  protected openForm(room: Room | null): void {
    this.editedRoom = room
    this.formOpen = true
  }

  protected closeForm(): void {
    this.formOpen = false
    if (this.route.snapshot.queryParamMap.has('form')) {
      this.router.navigate([], {relativeTo: this.route, replaceUrl: true}) // so that a reload does not open the form again
    }
  }

  protected loadRooms(afterCreate = false): void {
    this.loadFailed = false
    this.roomService.getAllRooms().subscribe({
      next: rooms => {
        this.rooms = rooms
        this.groups = GROUPS
          .map(({name, icon}) => ({name, icon, count: rooms.filter(room => groupOf(room) === name).length}))
          .filter(group => group.count > 0)
        // The last room of the selected group may just have been deleted
        if (!this.groups.some(group => group.name === this.selectedGroup)) this.selectedGroup = null
        if (afterCreate) {
          this.clearFilters()
          this.newId = Math.max(...rooms.map(room => room.rid))
        }
      },
      error: () => {
        if (this.webStorageService.role()) this.loadFailed = true
        else this.webStorageService.clearSession() // the session ended while the page was open
      }
    })
  }

  protected get visibleRooms(): Room[] {
    return this.rooms!.filter(room =>
      (this.selectedGroup === null || groupOf(room) === this.selectedGroup)
      && matchesSearch(this.searchText, [room.roomNumber, ...room.residents.map(resident => resident.fullname)]))
  }

  protected namesOf(room: Room): string {
    return room.residents.map(resident => resident.fullname).join(', ')
  }

  protected selectGroup(name: GroupName | null): void {
    this.selectedGroup = name
    this.page = 1
  }

  protected clearFilters(): void {
    this.searchText = ''
    this.page = 1
    this.selectedGroup = null
  }

  protected confirmDelete(): void {
    const room = this.roomToDelete!
    this.roomToDelete = null
    if (room.residents.length) return // was only told why it can not be deleted
    const reload = () => this.loadRooms()
    // Also after an error, because then somebody may have moved in since the page was opened
    this.roomService.removeRoom(room).subscribe({next: reload, error: reload})
  }

}
