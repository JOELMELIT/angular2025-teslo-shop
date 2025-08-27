import { HttpEvent, HttpEventType, HttpHandlerFn, HttpRequest } from "@angular/common/http";
import { Observable, tap } from "rxjs";


export function loggingInterceptor(
  req: HttpRequest<unknown>,
  //next... Se usa para pasar la petición HTTP (req) al siguiente interceptor o al backend, devolviendo un observable con los eventos de la respuesta.
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> {

  return next(req).pipe(
    tap(event => {
      if (event.type === HttpEventType.Response) {
        console.log(req.url, 'returned a response with status', event.status);
      }
    })
  );

}
