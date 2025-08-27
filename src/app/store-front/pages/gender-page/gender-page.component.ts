import { ProductsService } from '@/products/services/products.service';
import { Component, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { ProductCardComponent } from "../../../products/components/product-card/product-card.component";
import { PaginationService } from '@/shared/components/pagination/pagination.service';
import { PaginationComponent } from '@/shared/components/pagination/pagination.component';


@Component({
  selector: 'app-gender-page',
  imports: [ProductCardComponent, PaginationComponent],
  templateUrl: './gender-page.component.html',
  standalone: true,
})
export class GenderPageComponent {

  productsService = inject(ProductsService); // Inyecta el servicio ProductsService, que contiene los métodos para obtener productos desde la API.

  paginationService = inject(PaginationService); // Inyecta el servicio PaginationService, que maneja la paginación de productos.

  router = inject(ActivatedRoute); // Inyecta el servicio ActivatedRoute, que permite acceder a los parámetros de la ruta activa (por ejemplo, /gender/men).

  gender = toSignal(
    this.router.params.pipe(
      map( ({gender}) => gender)
  )) // Usa map(({gender}) => gender) para extraer solo el valor del parámetro gender de la URL.
  // Así, gender será una señal que siempre tendrá el valor actual del parámetro gender y se actualizará automáticamente si cambia la ruta.



  productsResource = rxResource({
    request: () => ({
      gender: this.gender(),
      page: this.paginationService.currentPage() - 1 // Restamos 1 porque la API espera un offset basado en 0
    }), // Usa
    loader: ({ request }) => {
      return this.productsService
        .getProducts({
          gender: request.gender,
          offset: request.page * 9, // Asumiendo que cada página tiene 9 productos
        });
    },
  });



}
