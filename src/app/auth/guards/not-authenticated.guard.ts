import { inject } from '@angular/core';
import { CanMatchFn, Route, Router, UrlSegment } from '@angular/router';
import { AuthService } from '@auth/services/auth.service';
import { firstValueFrom } from 'rxjs';

export const NotAuthenticatedGuard: CanMatchFn =async(
  route: Route,
  segments: UrlSegment[]
) => {
  //console.log('NotAuthenticatedGuard');
  const authService = inject(AuthService);

  // El router se ocupara cuando el usuario no esta autenticado, necesitamos sacarlo
  const router = inject(Router);

  // El firstValueFrom nos permite mandar un Observable y esperar la respuesta como si fuera una promesa, con lo cual podremos hacer uso del async y await
  const isAuthenticated = await firstValueFrom(authService.checkStatus());
  //console.log({isAuthenticated});

  if( isAuthenticated ){
    router.navigateByUrl('/'); // Si esta autenticado lo redirige al home
    return false; // return en false para que el usuario no acceda
  }

  return true;
}


/*

CanMatchFn - es un tipo de función en Angular Router que se utiliza para definir guards (guardianes) que controlan si una ruta puede ser activada (cargada) o no.

*/
