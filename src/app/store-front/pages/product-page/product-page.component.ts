import { ProductImagePipe } from '@/products/pipes/product-image.pipe';
import { ProductsService } from '@/products/services/products.service';
import { SlicePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ProductCarouselComponent } from "../../../products/components/product-carousel/product-carousel.component";

@Component({
  selector: 'app-product-page',
  imports: [ProductCarouselComponent],
  templateUrl: './product-page.component.html',
  standalone: true,
})
export class ProductPageComponent {

  activatedRoute = inject(ActivatedRoute);
  productsService = inject(ProductsService);

  /*
  Obtenemos el idSlug de la ruta activa. Esto se hace para que el idSlug sea reactivo y se actualice si cambia, si no se hace así, el idSlug solo se obtiene una vez al cargar el componente y no se actualiza si el usuario navega a otra ruta con un idSlug diferente.

  productIdSlug = inject(ActivatedRoute).snapshot.params['idSlug'];

  Para que el idSlug sea reactivo, usamos el operador 'params' de ActivatedRoute
  y lo asignamos a una variable reactiva, esto permite que el componente se actualice automáticamente si el idSlug cambia, esto es útil si el usuario navega a otra ruta con un idSlug diferente y el componente se vuelve a cargar con el nuevo idSlug.
  */
  productIdSlug = this.activatedRoute.snapshot.params['idSlug'];


  productsResource = rxResource({
    request: () => ({ idSlug: this.productIdSlug }),
    loader: ({ request }) => {
      return this.productsService.getProductByIdSlug( request.idSlug )
    },
  });




}
