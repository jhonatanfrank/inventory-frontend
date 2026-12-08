import { Component, inject } from '@angular/core';
import {
  ButtonDirective,
  CardBodyComponent,
  CardComponent,
  ColComponent,
  ContainerComponent,
  RowComponent
} from '@coreui/angular';
import { AuthService } from '../../authentication/login/service/auth.service';
import { ToastService } from '../../../services/toast.service';

@Component({
  selector: 'app-page403',
  templateUrl: './page403.component.html',
  styleUrl: './page403.component.scss',
  imports: [
    ButtonDirective,
    CardBodyComponent,
    CardComponent,
    ColComponent,
    ContainerComponent,
    RowComponent
  ]
})
export class Page403Component {
  readonly #authService = inject(AuthService);
  readonly #toastService = inject(ToastService);

  logout(): void {
    this.#authService.logout().subscribe({
      next: response => {
        if (response?.message) {
          this.#toastService.show(response.message, 'success');
        }
      },
      error: error => this.#toastService.show(
        error?.error?.message || error?.error?.error || 'No se pudo confirmar el cierre de sesión.',
        'error'
      )
    });
  }
}
