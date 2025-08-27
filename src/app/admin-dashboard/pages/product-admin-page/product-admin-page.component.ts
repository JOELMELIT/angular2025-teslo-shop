import { ProductsService } from '@/products/services/products.service';
import { Component, effect, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { ProductDetailsComponent } from "./product-details/product-details.component";

@Component({
  selector: 'app-product-admin-page',
  imports: [ProductDetailsComponent],
  templateUrl: './product-admin-page.component.html',
  standalone: true,
})
export class ProductAdminPageComponent {

  activatedRoute = inject(ActivatedRoute); // Inyectamos la ruta activada
  router = inject(Router); // Inyectamos el router para hacer la redirección
  productService = inject(ProductsService); // Inyectamos el servicio de productos


  // Obtenemos el ID del producto de los parámetros de la ruta. Utilizamos toSignal para convertir el observable en un valor reactivo (señal)
  productId = toSignal(
    this.activatedRoute.params.pipe(
      map(params => params['id']) // Obtenemos el ID del producto de los parámetros de la ruta
    )
  )

  productResource =  rxResource({
    request: () => ({
      id: this.productId() // Usamos el ID del producto obtenido de los parámetros de la ruta
    }),
    loader: ({ request }) => {
      return this.productService.getProductById( request.id);
    }
  });

  redirectEffect = effect(() => { // Efecto que se ejecuta cuando el producto es cargado
    if( this.productResource.error() ) {
      this.router.navigateByUrl('/admin/products');
    }
  });


}
