import { Component, computed, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-pagination',
  imports: [RouterLink],
  templateUrl: './pagination.component.html',
  standalone: true,
})
export class PaginationComponent {

  pages = input(0);
  currentPage = input<number>(1);

  activePage = linkedSignal(this.currentPage);
  // Angular recomienda que cuando tenemos una señal que se inicializa con algo que puede cambiar desde el input (ej. currentPage) o cuando ya no queremos que el valor cambie, se recomienda el uso del linkedSignal para que se mantenga la referencia y no se pierda el valor inicial.

  getPageList = computed(() => {
    return Array.from({ length: this.pages() }, (_, i) => i + 1);
  })


}


  /*
  signal

    1. Crea una señal reactiva independiente.
    2. No está vinculada a ningún input, así que solo cambia cuando tú la actualizas manualmente con .set() o .update().
    3. Útil para estados internos del componente.

  linkedSignal(input)

    1. Crea una señal reactiva vinculada a un input del componente.
    2. Cuando el input cambia (por ejemplo, porque el padre lo actualiza), la señal también se actualiza automáticamente.
    3. Si cambias la señal con .set(), también se refleja en el input (si es posible).
    4. Útil cuando quieres que el estado local y el input estén sincronizados.

  */
