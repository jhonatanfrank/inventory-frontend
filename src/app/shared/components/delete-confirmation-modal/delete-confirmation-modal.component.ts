import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ModalModule } from '@coreui/angular';
import { IconDirective } from '@coreui/icons-angular';

@Component({
  selector: 'app-delete-confirmation-modal',
  templateUrl: './delete-confirmation-modal.component.html',
  imports: [IconDirective, ModalModule],
})
export class DeleteConfirmationModalComponent {
  @Input() visible = false;
  @Input() title = 'Confirmar eliminación';
  @Input() actionVerb = 'eliminar';
  @Input() itemLabel = 'el elemento';
  @Input() itemName = '';
  @Input() message = '';
  @Input() confirmLabel = 'Eliminar';
  @Input() busyLabel = 'Eliminando...';
  @Input() isBusy = false;

  @Output() readonly confirmed = new EventEmitter<void>();
  @Output() readonly cancelled = new EventEmitter<void>();

  handleVisibilityChange(visible: boolean): void {
    if (!visible && !this.isBusy) {
      this.cancelled.emit();
    }
  }

  cancel(): void {
    if (!this.isBusy) {
      this.cancelled.emit();
    }
  }

  confirm(): void {
    if (!this.isBusy) {
      this.confirmed.emit();
    }
  }
}
