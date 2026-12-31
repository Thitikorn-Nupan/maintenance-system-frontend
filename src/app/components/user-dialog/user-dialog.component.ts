import {formatDate} from '@angular/common';
import {Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';
import {FormControl, FormGroup} from "@angular/forms";
import {reasonOf} from "../../alerts/alert.interceptor";
import {User} from "../../entities/user";
import {RoomService} from "../../services/room.service";
import {UserService} from "../../services/user.service";
import {WebStorageService} from "../../services/web-storage.service";
import {email, errorOf, newPassword, optional, pastDate, phoneDigits, phoneNumber, required, today, INVALID_FIELD} from "../../validation/validators";
import {DialogComponent} from "../dialog/dialog.component";
import {Option} from "../select/select.component";

/**
 * Form in a modal that adds a resident, or edits the given one. Their email only counts once they opened the link that
 * is sent there; with the first one they also choose their password. Of an administrator it only shows the details
 */
@Component({
  selector: 'ms-user-dialog',
  templateUrl: './user-dialog.component.html',
  styleUrls: ['../../styles/page.css', '../../styles/dialog.css', '../../styles/form.css', '../../styles/choices.css', './user-dialog.component.css']
})
export class UserDialogComponent implements OnInit {

  /** The user to edit; null adds a new one */
  @Input() public user : User | null = null
  @Output() public readonly closed = new EventEmitter<void>()
  @Output() public readonly saved = new EventEmitter<void>()

  @ViewChild(DialogComponent) private dialog! : DialogComponent

  /** The rooms to choose from, lowest number first */
  protected rooms : Option[] = []
  protected roomPlaceholder = 'Loading rooms…'
  protected roomsFailed = false
  /** Administrators change their own details in the account settings. The backend has the same rule */
  protected viewOnly = false
  protected isMe = false
  /** Sending the link again, for an email that is not confirmed yet */
  protected resending : 'no' | 'busy' | 'done' = 'no'
  protected saving = false
  protected askDiscard = false
  protected readonly today = today()
  protected readonly errorOf = errorOf

  protected readonly form = new FormGroup({
    fullname: new FormControl('', {nonNullable: true, validators: required('Enter the full name.')}),
    roomNumber: new FormControl('', {nonNullable: true, validators: required('Choose a room.')}),
    phone: new FormControl('', {nonNullable: true, validators: phoneNumber}),
    birthday: new FormControl('', {nonNullable: true, validators: optional(pastDate)}),
    gender: new FormControl('', {nonNullable: true}),
    email: new FormControl('', {nonNullable: true, validators: optional(email)}),
    password: new FormControl('', {nonNullable: true, validators: optional(newPassword)}),
  })

  constructor(private readonly userService: UserService,
              private readonly roomService: RoomService,
              private readonly webStorageService: WebStorageService,
              private readonly host: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    if (this.user?.authorities === 'admin') {
      this.viewOnly = true
      this.isMe = this.user.id === this.webStorageService.getUserFormToken()?.id
      return
    }
    this.loadRooms()
    if (!this.user) return
    const {fullname, roomNumber: room, phone, birthday, gender, email: address} = this.user
    this.form.reset({
      fullname: fullname ?? '',
      roomNumber: room ?? '',
      phone: phone ?? '',
      birthday: birthday ? formatDate(birthday, 'yyyy-MM-dd', 'en-US') : '',
      gender: gender ?? '',
      email: address ?? this.user.pendingEmail ?? ''
    })
  }

  protected loadRooms(): void {
    this.roomsFailed = false
    this.roomService.getAllRooms().subscribe({
      next: rooms => {
        this.rooms = rooms
          .map(({roomNumber, residents}) => ({value: roomNumber, label: roomNumber, note: residents.length ? 'Occupied' : 'Empty'}))
          .sort((a, b) => a.label.localeCompare(b.label, 'en', {numeric: true}))
        this.roomPlaceholder = rooms.length ? 'Choose a room' : 'No rooms yet. Add one on the Rooms page'
      },
      error: () => {
        this.roomsFailed = true
        this.roomPlaceholder = 'Choose a room'
      }
    })
  }

  protected save(): void {
    if (this.saving) return
    this.form.markAllAsTouched()
    if (this.form.invalid) {
      this.host.nativeElement.querySelector<HTMLElement>(INVALID_FIELD)?.focus()
      return
    }
    const values = this.form.getRawValue()
    const user = {
      fullname: values.fullname.trim(),
      roomNumber: values.roomNumber || null,
      phone: phoneDigits(values.phone) || null,
      birthday: values.birthday || null,
      gender: values.gender || null,
      email: values.email || null,
      password: values.email && values.password || null
    }
    const sendsLink = !!user.email && ![this.user?.email, this.user?.pendingEmail].some(known => known?.toLowerCase() === user.email!.toLowerCase())

    this.saving = true
    this.form.disable()
    const request = this.user ? this.userService.editUser({id: this.user.id, ...user}, sendsLink) : this.userService.addUser(user)
    request.subscribe({
      next: done => {
        this.stopSaving()
        if (!done) return
        this.saved.emit()
        this.closeNow()
      },
      error: response => {
        this.stopSaving()
        if (/^Room .* does not exist/.test(response.error?.message)) { // deleted or renamed since the form was opened
          this.loadRooms()
          this.form.controls.roomNumber.setErrors({message: 'This room no longer exists. Choose another room.'})
          this.host.nativeElement.querySelector<HTMLElement>('#user-room')?.focus()
          return
        }
        if (/already in use|already invited|email could not be sent/.test(response.error?.message)) {
          this.form.controls.email.setErrors({message: reasonOf(response) + '.'})
          this.host.nativeElement.querySelector<HTMLElement>('#user-email')?.focus()
          return
        }
        const taken = /Duplicate entry .* for key '(?:users\.)?(phone|email)'/.exec(response.error?.message)?.[1] as 'phone' | 'email' | undefined
        if (taken) {
          this.form.controls[taken].setErrors({message: `Another user already has this ${taken === 'phone' ? 'phone number' : 'email'}.`})
          this.host.nativeElement.querySelector<HTMLElement>(`#user-${taken}`)?.focus()
        }
      }
    })
  }

  protected get linkExpired(): boolean {
    return new Date(this.user!.linkWorksUntil!).getTime() < Date.now()
  }

  protected resendLink(): void {
    this.resending = 'busy'
    this.userService.resendLink(this.user!.id, this.user!.pendingEmail!).subscribe({
      next: () => {
        this.resending = 'done'
        this.saved.emit()
      },
      error: () => (this.resending = 'no') // the alert tells what went wrong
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
