import {HttpResponse} from "@angular/common/http";

/** A file from the backend, named the way the backend named it */
export function fileFrom(response: HttpResponse<Blob>, otherwise: string): File {
  const name = /filename="([^"]+)"/.exec(response.headers.get('Content-Disposition') ?? '')?.[1]
  return new File([response.body!], name ?? otherwise, {type: response.body!.type})
}
