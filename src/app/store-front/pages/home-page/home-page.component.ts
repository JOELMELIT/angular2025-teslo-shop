import { Component, inject, input, signal } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

import { ProductCardComponent } from '@/products/components/product-card/product-card.component';
//import { ProductCardComponent } from "../../../products/components/product-card/product-card.component";
import { ProductsService } from '@/products/services/products.service';
import { PaginationComponent } from '@/shared/components/pagination/pagination.component';
import { PaginationService } from '@/shared/components/pagination/pagination.service';


@Component({
  selector: 'app-home-page',
  imports: [ProductCardComponent, PaginationComponent],
  templateUrl: './home-page.component.html',
  standalone: true,
})
export class HomePageComponent {

  productsService = inject(ProductsService);

  paginationService = inject(PaginationService);

  /*
    activatedRoute = inject(ActivatedRoute);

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
  )*/



  productsResource = rxResource({
    request: () => ({page: this.paginationService.currentPage() - 1}), // Restamos 1 porque la API espera un offset basado en 0
    loader: ({ request }) => {
      return this.productsService.getProducts({
        offset: request.page * 9, // Asumiendo que cada página tiene 9 productos
      })
    },
  });




}
