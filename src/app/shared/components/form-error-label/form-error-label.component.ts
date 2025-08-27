import { FormUtils } from '@/utils/form-utils';
import { Component, input } from '@angular/core';
import { AbstractControl, ValidationErrors } from '@angular/forms';

@Component({
  selector: 'form-error-label',
  imports: [],
  templateUrl: './form-error-label.component.html',
  standalone: true,
})
export class FormErrorLabelComponent {

  // El AbstractControl se inyecta como un input requerido para que el componente pueda recibir el control del formulario al que se le aplicará la validación.
  control = input.required<AbstractControl>();

  get errorMessage() {

    const errors: ValidationErrors = this.control()?.errors || {};

    // Si el control ha sido tocado y tiene errores, se obtiene el mensaje de error correspondiente utilizando FormUtils. Si no, se retorna null para no mostrar ningún mensaje de error.
    // Esto es útil para evitar mostrar mensajes de error antes de que el usuario haya interactuado con el campo.
    return this.control()?.touched && Object.keys(errors).length > 0
      ? FormUtils.getTextError(errors)
      : null;

  }




}
