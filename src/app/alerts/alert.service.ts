import {Injectable, signal} from '@angular/core';

export interface Alert {
  readonly type : 'success' | 'error'
  readonly title : string
  readonly detail? : string
}

/** The one alert at the top of the screen, with a sound. ms-alerts draws it. A new alert replaces the previous one */
@Injectable({
  providedIn: 'root'
})
export class AlertService {

  public readonly alert = signal<Alert | null>(null)
  /** The ms-alerts that draws the alert is the newest one, because an open dialog covers everything outside it */
  public readonly outlets = signal<readonly object[]>([])

  private timer? : ReturnType<typeof setTimeout>
  private audio? : AudioContext

  constructor() {
    // Browsers only allow sound after the user has done something, and Safari wants it started right in that event
    for (const event of ['click', 'keydown']) {
      document.addEventListener(event, () => this.unlockSound(), {capture: true})
    }
  }

  public success(title: string, detail?: string): void {
    this.show({type: 'success', title, detail})
    this.timer = setTimeout(() => this.dismiss(), 5000)
  }

  /** Stays until it is closed or replaced, so that a failure is not missed */
  public error(title: string, detail?: string): void {
    this.show({type: 'error', title, detail})
  }

  public dismiss(): void {
    clearTimeout(this.timer)
    this.alert.set(null)
  }

  private show(alert: Alert): void {
    clearTimeout(this.timer)
    this.alert.set(alert)
    this.playSound(alert.type)
  }

  private unlockSound(): void {
    if (!('AudioContext' in window)) return
    this.audio ??= new AudioContext()
    if (this.audio.state !== 'running') this.audio.resume().catch(() => {}) // no sound is not worth an error
  }

  /** Two rising notes for success, two falling low ones for an error */
  private playSound(type: Alert['type']): void {
    const audio = this.audio
    if (audio?.state !== 'running') return
    const notes = type === 'success' ? [660, 880] : [330, 220]
    notes.forEach((frequency, index) => {
      const start = audio.currentTime + index * .14
      const note = audio.createOscillator()
      const volume = audio.createGain()
      note.type = type === 'success' ? 'sine' : 'triangle'
      note.frequency.value = frequency
      volume.gain.setValueAtTime(0, start)
      volume.gain.linearRampToValueAtTime(.2, start + .01)
      volume.gain.exponentialRampToValueAtTime(.001, start + .3)
      note.connect(volume).connect(audio.destination)
      note.start(start)
      note.stop(start + .3)
    })
  }

}
