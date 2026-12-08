import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error';

export interface ToastNotification {
  message: string;
  type: ToastType;
  duration: number;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  readonly notification = signal<ToastNotification | null>(null);

  show(message: string, type: ToastType = 'success', duration = 6000): void {
    this.notification.set({ message, type, duration });
  }

  dismiss(): void {
    this.notification.set(null);
  }
}
