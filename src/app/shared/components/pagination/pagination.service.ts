import { inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

@Injectable({providedIn: 'root'})
export class PaginationService {

  private activatedRoute = inject(ActivatedRoute);

  currentPage = toSignal(
    this.activatedRoute.queryParamMap.pipe(
      // + Convertimos el valor a número
      map((params) => params.get('page') ? +params.get('page')! : 1),
      //El siguiente map lo utilizaremos para el manejo de letras en el query param, http://localhost:4200/?page=4aaa
      map( (page) => (isNaN(page) ? 1 : page )), // Si no es un número, devolvemos 1
    ),
    {
      initialValue: 1, // Valor inicial si no hay query param
    }
  )

}
