import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  templateUrl: './loading-spinner.component.html',
  host: {
    'class': 'd-block w-100',
  },
})
export class LoadingSpinnerComponent {
  @Input({ required: true }) message = '';
}
