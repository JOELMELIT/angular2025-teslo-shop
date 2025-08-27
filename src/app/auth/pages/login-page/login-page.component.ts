import { Component, inject, signal, OnChanges } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '@/auth/services/auth.service';

@Component({
  selector: 'app-login-page',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './login-page.component.html',
  standalone: true,
})
export class LoginPageComponent {

  fb = inject(FormBuilder)
  hasError = signal<boolean>(false);
  isPosting = signal<boolean>(false);

  // Inyectar el RouterLink para redirigir al usuario después del login
  router = inject(Router);

  // Inyectar el servicio de autenticación
  authService = inject(AuthService)

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });


  OnSubmit() {
    //this.isPosting.set(true);
    //this.hasError.set(false);

    if (this.loginForm.invalid) {
      this.hasError.set(true);
      //this.isPosting.set(false);
      setTimeout(() => {
        this.hasError.set(false);
      }, 2000);
      return;
    }

    const { email = '', password = '' } = this.loginForm.value;

    // Aquí iría la lógica para enviar el formulario, por ejemplo, llamar a un servicio de autenticación.
    console.log({ email, password });

    this.authService
      .login(email!, password!)
      .subscribe( (isAuthenticated) => {
        if( isAuthenticated ) {
          // Redirigir al usuario a la página de inicio o a otra página después del login exitoso
          this.router.navigateByUrl('/');
          return;
        }

        // Si la autenticación falla, mostrar un mensaje de error
        this.hasError.set(true);
        // Se pone setTimeout para ocultar el mensaje de error después de 2 segundos
        setTimeout(() => {
          this.hasError.set(false);
        }, 2000);

      });


  }

}

/*
ReactiveFormsModule : Es un módulo de Angular que permite crear y gestionar formularios reactivos.
                      Con él puedes definir la estructura, validaciones y lógica de los formularios en TypeScript, y vincularlos fácilmente al HTML.

fb = inject(FormBuilder): Inyecta el servicio FormBuilder en el componente.
                          Esto te permite crear y configurar formularios reactivos de manera sencilla, usando métodos como fb.group() para definir los campos y sus validaciones.


*/
