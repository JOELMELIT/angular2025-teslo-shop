import { AfterViewInit, Component, ElementRef, input, OnChanges, SimpleChanges, viewChild } from '@angular/core';

// import Swiper JS
import Swiper from 'swiper';
import {Navigation, Pagination} from 'swiper/modules';

// import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { ProductImagePipe } from '@/products/pipes/product-image.pipe';

@Component({
  selector: 'product-carousel',
  imports: [ProductImagePipe],
  templateUrl: './product-carousel.component.html',
  standalone: true,
  styles: `
    .swiper{
      width: 100%;
      height: 500px;
    }
  `
})
export class ProductCarouselComponent implements AfterViewInit, OnChanges{

  images = input.required<string[]>();
  swiperDiv = viewChild.required<ElementRef>('swiperDiv');

  swiper: Swiper | undefined = undefined;


  // Cada vez que las imágenes cambien, se ejecutará ngOnChanges.
  // Esto es necesario porque el componente de Angular no detecta automáticamente los cambios en las imágenes y por lo tanto no reinicia el swiper. Con esto, cada vez que las imágenes cambien, se reiniciará el swiper y se mostrarán las nuevas imágenes
  ngOnChanges(changes: SimpleChanges): void {
    if( changes['images'].firstChange ) {
      return;
    }
    if( !this.swiper ) return; // Si el swiper no está inicializado, no hacer nada

    this.swiper.destroy(true, true); // Destruye el swiper actual, si existe y elimina los estilos inline y clases añadidas por swiper para que no haya conflictos al reiniciar el swiper de nuevo.
    //console.log(changes);

    const paginationEl: HTMLDivElement = this.swiperDiv().nativeElement?.querySelector('.swiper-pagination');

    paginationEl.innerHTML = ''; // Limpia el contenido de la paginación para evitar duplicados

    // Reinicia el swiper con las nuevas imágenes después de un pequeño retraso para asegurar que el DOM se ha actualizado correctamente antes de reiniciar el swiper de nuevo y evitar errores. También es posible usar el ngAfterViewInit, pero en este caso no es necesario.
    setTimeout(() => {
      this.swiperInit();
    }, 100);

    //console.log(paginationEl);
  }

  ngAfterViewInit(): void {
    this.swiperInit();
  }

  swiperInit(){
    const element = this.swiperDiv().nativeElement;

    if( !element) {
      console.error('Swiper element not found');
      return;
    }

    this.swiper = new Swiper(element, {
      // Optional parameters
      direction: 'horizontal',
      loop: true,

      modules: [
        Navigation,
        Pagination
      ],

      // La pagination sirve para los puntos de la parte inferior
      pagination: {
        el: '.swiper-pagination',
      },

      // El navigation sirve para los botones de siguiente y anterior
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
      },

      // El scrollbar sirve para la barra de desplazamiento
      scrollbar: {
        el: '.swiper-scrollbar',
      },
    });
  }


}
