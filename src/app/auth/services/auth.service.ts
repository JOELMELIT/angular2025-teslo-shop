import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { environment } from 'src/environments/environment';
import { User } from '@/auth/interfaces/user.interface';
import { AuthResponse } from '@/auth/interfaces/auth-response.interface';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { rxResource } from '@angular/core/rxjs-interop';


type AuthStatus = 'checking' | 'authenticated' | 'not-authenticated';
const baseUrl = environment.baseUrl;

@Injectable({providedIn: 'root'})
export class AuthService {

  private _authStatus = signal<AuthStatus>('checking');
  private _user = signal<User|null>(null);
  private _token = signal<string|null>( localStorage.getItem('token') );

  private http = inject(HttpClient);

  // Tan pronto el servicio es utilizado, revisamos el estatus de la autenticación
  checkStatusResource = rxResource({
    // Solo va a tener la petición del loader
    loader: () => this.checkStatus()
  })

  // Método para actualizar el estado de autenticación
  authStatus = computed<AuthStatus>(() => {
    if(this._authStatus() === 'checking') {
      return 'checking';
    }

    if (this._user()) {
      return 'authenticated';
    }

    return 'not-authenticated';
    //return this._user() ? 'authenticated' : 'not-authenticated';
  });

  // Getters para acceder a los valores de usuario, token y roles
  user = computed<User|null>(() => this._user());
  token = computed<string|null>(() => this._token());
  isAdmin = computed<boolean>(() => this._user()?.roles.includes('admin') ?? false);



  // Método para establecer el usuario y el password
  login(email: string, password: string): Observable<boolean> {
    return this.http
      .post<AuthResponse>(`${ baseUrl }/auth/login`, {
        email: email,
        password: password
      })
      .pipe(
          // lo pasamos por el map para transformar los datos que pasan por el Observable, ademas el map espera que retornes un valor, no un observable.
          map((resp) => {
            return this.handleAuthSuccess(resp);
          }),
          // Manejar errores
          catchError((error: boolean) => {
            return this.handleAuthError(error)
          })
      );
  }

  checkStatus(): Observable<boolean>{

    const token = localStorage.getItem('token');

    if( !token ){
      this.logout();
      return of(false);
    }

    return this.http.get<AuthResponse>(` ${baseUrl}/auth/check-status`, {
      /*headers:{
        Authorization: `Bearer ${ token }`
      }*/
    }).pipe(
        // lo pasamos por el map para transformar los datos que pasan por el Observable, ademas el map espera que retornes un valor, no un observable.
        map((resp) => {
          return this.handleAuthSuccess(resp);
        }),
        // Manejar errores
        catchError((error: boolean) => {
          return this.handleAuthError(error)
        })
    )
  }

  logout(){
    this._user.set(null);
    this._token.set(null);
    this._authStatus.set('not-authenticated');

    localStorage.removeItem('token');
  }

  private handleAuthSuccess( { token, user }: AuthResponse){
    this._user.set(user);
    this._authStatus.set('authenticated');
    this._token.set(token);
    // Guardar el token en localStorage
    localStorage.setItem('token', token);

    return true;
  }

  private handleAuthError( error: any){
    this.logout();
    return of(false)
  }


  register(email: string, password: string, fullName: string): Observable<boolean> {
    return this.http
      .post<AuthResponse>(`${ baseUrl }/auth/register`, {
        email: email,
        password: password,
        fullName: fullName
      })
      .pipe(
          // lo pasamos por el map para transformar los datos que pasan por el Observable, ademas el map espera que retornes un valor, no un observable.
          map((resp) => {
            return this.handleAuthSuccess(resp);
          }),
          // Manejar errores
          catchError((error: boolean) => {
            return this.handleAuthError(error)
          })
      );
  }


}
