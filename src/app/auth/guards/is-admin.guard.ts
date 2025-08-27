import { inject } from "@angular/core";
import { CanMatchFn, Route, UrlSegment } from "@angular/router";
import { AuthService } from "../services/auth.service";
import { firstValueFrom } from "rxjs";



export const IsAdminGuard: CanMatchFn = async(
  route: Route,
  state: UrlSegment[]
) => {
  const authService = inject(AuthService);

  // El firstValueFrom nos permite mandar un Observable y esperar la respuesta como si fuera una promesa, con lo cual podremos hacer uso del async y await
  await firstValueFrom(authService.checkStatus());

  return authService.isAdmin(); // Verifica si el usuario tiene el rol de administrador
}

