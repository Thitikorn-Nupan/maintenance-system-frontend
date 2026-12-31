/** Counts down the seconds until something may be done again */
export class Countdown {

  public secondsLeft = 0
  private timer? : ReturnType<typeof setInterval>

  /** The clock decides, because a phone pauses the timer while another app is open */
  public startUntil(end: number): void {
    this.stop()
    const update = () => {
      this.secondsLeft = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      if (!this.secondsLeft) this.stop()
    }
    this.timer = setInterval(update, 1000)
    update()
  }

  public stop(): void {
    clearInterval(this.timer)
  }

}
