import { Component, inject, signal } from '@angular/core';
import { ProductTableComponent } from "@/products/components/product-table/product-table.component";
import { ProductsService } from '@/products/services/products.service';
import { PaginationService } from '@/shared/components/pagination/pagination.service';
import { rxResource } from '@angular/core/rxjs-interop';
import { PaginationComponent } from "@/shared/components/pagination/pagination.component";
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-products-admin-page',
  imports: [ProductTableComponent, PaginationComponent, RouterLink],
  templateUrl: './products-admin-page.component.html',
  standalone: true,
})
export class ProductsAdminPageComponent {

  productsService = inject(ProductsService);
  paginationService = inject(PaginationService);

  productsPerPage = signal(10); // Número de productos por página

  productsResource = rxResource({
    request: () => ({
      page: this.paginationService.currentPage() - 1, // Restamos 1 porque la API espera un offset basado en 0
      limit: this.productsPerPage(), // Usamos el valor de productosPerPage
    }),
    loader: ({ request }) => {
      return this.productsService.getProducts({
        offset: request.page * 9, // Asumiendo que cada página tiene 9 productos
        limit: request.limit // Pasamos el límite de productos por página
      })
    },
  });

}
