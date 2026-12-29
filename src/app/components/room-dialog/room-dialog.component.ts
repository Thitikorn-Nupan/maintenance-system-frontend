import {Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';
import {FormControl, FormGroup} from "@angular/forms";
import {Room} from "../../entities/room";
import {RoomService} from "../../services/room.service";
import {errorOf, roomNumber} from "../../validation/validators";
import {DialogComponent} from "../dialog/dialog.component";

/** Form in a modal that adds a room, or changes the number of the given one */
@Component({
  selector: 'ms-room-dialog',
  templateUrl: './room-dialog.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/dialog.css', '../../styles/form.css']
})
export class RoomDialogComponent implements OnInit {

  /** The room to edit; null adds a new one */
  @Input() public room : Room | null = null
  @Output() public readonly closed = new EventEmitter<void>()
  @Output() public readonly saved = new EventEmitter<void>()

  @ViewChild(DialogComponent) private dialog! : DialogComponent
  @ViewChild('number') private number! : ElementRef<HTMLInputElement>

  protected saving = false
  protected askDiscard = false
  protected readonly errorOf = errorOf
  protected readonly form = new FormGroup({
    roomNumber: new FormControl('', {nonNullable: true, validators: roomNumber})
  })

  constructor(private readonly roomService: RoomService) {}

  ngOnInit(): void {
    if (this.room) this.form.reset({roomNumber: this.room.roomNumber})
  }

  protected save(): void {
    if (this.saving) return
    this.form.markAllAsTouched()
    if (this.form.invalid) {
      this.number.nativeElement.focus()
      return
    }
    const room = this.form.getRawValue()
    this.saving = true
    this.form.disable()
    const request = this.room ? this.roomService.editRoom({rid: this.room.rid, ...room}) : this.roomService.addRoom(room)
    request.subscribe({
      next: done => {
        this.stopSaving()
        if (!done) return
        this.saved.emit()
        this.closeNow()
      },
      error: response => {
        this.stopSaving()
        if (/Duplicate entry/.test(response.error?.message)) {
          this.form.controls.roomNumber.setErrors({message: 'This room already exists.'})
          this.number.nativeElement.focus()
        }
      }
    })
  }

  protected leave(): void {
    if (this.saving) return
    if (this.form.dirty) this.askDiscard = true
    else this.closeNow()
  }

  protected closeNow(): void {
    this.dialog.close()
    this.closed.emit()
  }

  private stopSaving(): void {
    this.saving = false
    this.form.enable()
  }

}
