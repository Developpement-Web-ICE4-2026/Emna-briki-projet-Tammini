import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notifications = inject(NotificationService);

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        auth.logout();
        void router.navigate(['/login']);
      } else if (error.status === 403) {
        void router.navigate(['/forbidden']);
      } else if (error.status === 0) {
        notifications.show('Impossible de joindre le serveur. Vérifiez votre connexion.');
      } else if (error.status >= 500) {
        notifications.show('Une erreur est survenue. Veuillez réessayer.');
      }

      return throwError(() => error);
    }),
  );
};
