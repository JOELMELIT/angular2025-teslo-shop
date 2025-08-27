import { Product } from '@/products/interfaces/product.interface';
import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { ProductCarouselComponent } from "@/products/components/product-carousel/product-carousel.component";
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormUtils } from '@/utils/form-utils';
import { FormErrorLabelComponent } from "@/shared/components/form-error-label/form-error-label.component";
import { ProductsService } from '@/products/services/products.service';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'product-details',
  imports: [ProductCarouselComponent, ReactiveFormsModule, FormErrorLabelComponent],
  templateUrl: './product-details.component.html',
  standalone: true,
})
export class ProductDetailsComponent implements OnInit{

  product = input.required<Product>();
  router = inject(Router);

  productService = inject(ProductsService);
  wasSaved = signal(false);

  imageFileList : FileList | undefined  = undefined;
  tempImages = signal<string[]>([]); // Aquí se almacenarán las URLs temporales de las imágenes seleccionadas

  imagesToCarousel = computed( () => {
    const currentProductImages = [
      ...this.product().images,
      ...this.tempImages()
    ]; // Combina las imágenes del producto con las imágenes temporales seleccionadas

    return currentProductImages;
  });

  fb = inject(FormBuilder);

  productForm = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    slug: [
      '',
      [Validators.required, Validators.pattern(FormUtils.slugPattern)]
    ],
    price: [
      0,
      [Validators.required, Validators.min(0)]
    ],
    stock: [
      0,
      [Validators.required, Validators.min(0)]
    ],
    sizes: [
      ['']
    ],
    images: [
      []
    ],
    tags:[''],
    gender: [
      'men',
      [Validators.required, Validators.pattern(/men|women|kid|unisex/)]
    ],
  });


  sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  ngOnInit(): void {
    this.setFormValue(this.product());
    // Aquí se establece el valor del formulario con los datos del producto recibido como input.
  }


  // Este método se utiliza para establecer los valores del formulario a partir de un objeto parcial de tipo Product.
  setFormValue(formLike: Partial<Product>) {
    this.productForm.reset(this.product() as any)

    // El método de patchValue se utiliza para actualizar los valores del formulario sin afectar a los valores que no se especifican, lo que es útil para mantener los valores existentes que no se están modificando.

    //this.productForm.patchValue(formLike as any);
    this.productForm.patchValue({tags: formLike.tags?.join(',')}); // Aquí se convierte el array de tags en un string separado por comas
  }

  onSizeClicked(size: string) {

    const currentSizes = this.productForm.value.sizes ?? [];

    if (currentSizes.includes(size)) {
      // Si el tamaño ya está seleccionado, se elimina del array
      //this.productForm.get('sizes')?.setValue(currentSizes.filter(s => s !== size));

      // Otra forma de hacerlo es usando splice
      currentSizes.splice(currentSizes.indexOf(size), 1);
    } else {
      // Si el tamaño no está seleccionado, se añade al array
      //this.productForm.get('sizes')?.setValue([...currentSizes, size]);

      // Otra forma de hacerlo es usando push
      currentSizes.push(size);
    }

    // Actualizamos el valor del formulario con el array modificado
    this.productForm.patchValue({sizes: currentSizes});

  }

  async onSubmit() {
    const isValid = this.productForm.valid;
    this.productForm.markAllAsTouched(); // Marca todos los campos como tocados para mostrar los errores de validación
    // Aquí se comprueba si el formulario es válido antes de proceder con la lógica de envío.
    if (!isValid) return;

    const formValue = this.productForm.value;

    // Al hacerlo partial, se pueden omitir campos que no son necesarios para la lógica de envío.
    const productLike: Partial<Product> = {
     ...(formValue as any),
     tags: formValue.tags
      ?.toLowerCase()
      .split(',').map(tag => tag.trim()) ?? [],
    };

    if(this.product().id === 'new') {

      const product = await firstValueFrom( // Convertimos el Observable a una Promesa para poder usar async/await
         this.productService.createProduct(productLike, this.imageFileList)
      ); // El firstValueFrom ya hace la suscripción y desuscripción automáticamente

      this.router.navigateByUrl(`/admin/products/${product.id}`); // Navegamos a la página de detalles del producto recién creado

    } else { // Si el id del producto no es 'new', significa que se está actualizando un producto existente.

      await firstValueFrom( // Convertimos el Observable a una Promesa para poder usar async/await
        // Aquí se llama al método updateProduct del servicio de productos, pasando el id del producto y los datos actualizados.
        this.productService.updateProduct(this.product().id, productLike, this.imageFileList)
      ); // El firstValueFrom ya hace la suscripción y desuscripción automáticamente
    }

    this.wasSaved.set(true);
    setTimeout(() => this.wasSaved.set(false), 3000); // Oculta el mensaje después de 3 segundos

  }

  //Images
  onFilesChanged( event: Event) {

    const fileList = (event.target as HTMLInputElement).files; // Obtenemos los archivos seleccionados del evento
    this.tempImages.set([]); // Limpiamos las imágenes temporales anteriores

    this.imageFileList = fileList ?? undefined;

    // Aquí se crea un array de URLs de los archivos seleccionados para poder mostrarlos en el carrusel de imágenes.
    const imageUrls = Array.from(fileList ?? []).map(file =>
      URL.createObjectURL(file) // Creamos una URL temporal para cada archivo seleccionado
    );

    this.tempImages.set(imageUrls); // Actualizamos la señal con las nuevas URLs de las imágenes seleccionadas

    console.log({imageUrls});



  }

}
