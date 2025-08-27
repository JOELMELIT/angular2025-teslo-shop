import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../auth/services/auth.service';

@Component({
  selector: 'app-admin-dashboard-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-dashboard-layout.component.html',
  standalone: true,
})
export class AdminDashboardLayoutComponent {

  authService = inject(AuthService); // Inyectamos el servicio de autenticación

  user = computed(() => this.authService.user()); // Computed para obtener el usuario actual



}
