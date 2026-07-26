import { Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  imports: [],
  templateUrl: './toast.html',
})
export class Toast {
  toastService = inject(ToastService);

  getBgClass(type: string): string {
    switch (type) {
      case 'success':
        return 'bg-green-600';
      case 'error':
        return 'bg-red-600';
      case 'info':
        return 'bg-[var(--theme-cta-bg)]';
      default:
        return 'bg-gray-800';
    }
  }
}
