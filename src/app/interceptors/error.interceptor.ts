import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Suprime o log automático do Angular para erros HTTP
      // O erro ainda será propagado para o subscriber
      return throwError(() => error);
    })
  );
};
