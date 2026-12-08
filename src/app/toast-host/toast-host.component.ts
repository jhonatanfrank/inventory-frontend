import { Component, inject } from '@angular/core';
import {
  ToastBodyComponent,
  ToastComponent,
  ToasterComponent,
  TextColorDirective
} from '@coreui/angular';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-toast-host',
  templateUrl: './toast-host.component.html',
  imports: [
    ToastBodyComponent,
    ToastComponent,
    ToasterComponent,
    TextColorDirective
  ]
})
export class ToastHostComponent {
  readonly toastService = inject(ToastService);

  onVisibilityChange(visible: boolean): void {
    if (!visible) {
      this.toastService.dismiss();
    }
  }
}
