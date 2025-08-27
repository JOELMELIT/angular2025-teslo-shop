import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';

import { routes } from './app.routes';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { loggingInterceptor } from '@shared/interceptors/logging.interceptor';
import { authInterceptor } from '@auth/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withHashLocation()), // Configura el enrutador para usar la estrategia de ubicación con hash. #/home
    provideHttpClient(
      //Configures the current HttpClient instance to make requests using the fetch API.
      withFetch(),
      //adds one or more functional-style HTTP interceptors to the configuration of the HttpClient instance.
      withInterceptors([
        //loggingInterceptor,
        authInterceptor
      ])
    ),
  ],
};
