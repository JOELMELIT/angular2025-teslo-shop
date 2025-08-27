import { Routes } from '@angular/router';
import { NotAuthenticatedGuard } from './auth/guards/not-authenticated.guard';

export const routes: Routes = [

  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.routes'), // lazy loading auth module
    //TODO: add auth guards if needed
    canMatch:[
      /*() => {
        console.log('Hola Mundo');
        return true; // si algún guard retorna false, entonces no se mostrara el contenido de la ruta
      },*/
      NotAuthenticatedGuard, // si algún guard retorna false, entonces no se mostrara el contenido de la ruta, pero si mostrara el contenido si regresa true, null o undefined
    ]
  },
  {
    path: 'admin',
    loadChildren: () => import('./admin-dashboard/admin-dashboard.routes'), // lazy loading admin dashboard module
  },
  {
    path: '',
    loadChildren: () => import('./store-front/store-front.routes'), // lazy loading store front module
  },
  {
    path: '**',
    redirectTo: '',
  }

];
