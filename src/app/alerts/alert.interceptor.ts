import {Injectable} from '@angular/core';
import {HttpContext, HttpContextToken, HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse} from "@angular/common/http";
import {Observable, tap} from "rxjs";
import {AlertService} from "./alert.service";

interface AlertTexts {
  readonly success : string
  readonly error : string
}

const ALERT_TEXTS = new HttpContextToken<AlertTexts | null>(() => null)

/**
 * Makes a request report its result to the user. Pass it as the request's context:
 * this.http.put(url, body, {context: alertOn('Changes saved', 'Changes not saved'), headers})
 */
export const alertOn = (success: string, error: string): HttpContext =>
  new HttpContext().set(ALERT_TEXTS, {success, error})

/** Shows an alert for every request that was sent with alertOn() */
@Injectable()
export class AlertInterceptor implements HttpInterceptor {

  constructor(private readonly alertService: AlertService) {}

  public intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const texts = request.context.get(ALERT_TEXTS)
    if (!texts) return next.handle(request)
    return next.handle(request).pipe(tap({
      next: event => {
        if (!(event instanceof HttpResponse)) return
        // The API answers false when it changed no row
        if (event.body === false) this.alertService.error(texts.error, 'It no longer exists. Reload the page to see the current list.')
        else this.alertService.success(texts.success)
      },
      error: (response: HttpErrorResponse) => this.alertService.error(texts.error, reasonOf(response))
    }))
  }

}

/** What went wrong with a request, in words for the user */
export function reasonOf(response: HttpErrorResponse): string {
  if (response.status === 0) return 'The server cannot be reached. Check your connection and try again.'
  if (response.status === 401 || response.status === 403) return 'Your session has expired or you have no access. Log in again.'
  if (response.status === 404) return 'It no longer exists.'
  const message : string = response.error?.message ?? response.error?.detail ?? ''
  const duplicate = /Duplicate entry '([^']+)'/.exec(message)
  if (duplicate) return `${duplicate[1]} is already in use.`
  // Database errors start with the whole SQL statement; what went wrong is the last part
  return message.split(';').pop()!.trim() || 'Something went wrong on the server. Try again.'
}
