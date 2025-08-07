import Swal from 'sweetalert2';

export interface NotificationOptions {
  title?: string;
  text?: string;
  icon?: 'success' | 'error' | 'warning' | 'info' | 'question';
  confirmButtonText?: string;
  cancelButtonText?: string;
  showCancelButton?: boolean;
  timer?: number;
  timerProgressBar?: boolean;
}

export class Notification {
  static success(title: string, text?: string, options?: Partial<NotificationOptions>) {
    return Swal.fire({
      title,
      text,
      icon: 'success',
      confirmButtonText: 'OK',
      confirmButtonColor: '#10b981',
      timer: 3000,
      timerProgressBar: true,
      showCloseButton: true,
      ...options
    });
  }

  static error(title: string, text?: string, options?: Partial<NotificationOptions>) {
    return Swal.fire({
      title,
      text,
      icon: 'error',
      confirmButtonText: 'OK',
      confirmButtonColor: '#ef4444',
      showCloseButton: true,
      ...options
    });
  }

  static warning(title: string, text?: string, options?: Partial<NotificationOptions>) {
    return Swal.fire({
      title,
      text,
      icon: 'warning',
      confirmButtonText: 'OK',
      confirmButtonColor: '#f59e0b',
      showCloseButton: true,
      ...options
    });
  }

  static info(title: string, text?: string, options?: Partial<NotificationOptions>) {
    return Swal.fire({
      title,
      text,
      icon: 'info',
      confirmButtonText: 'OK',
      confirmButtonColor: '#3b82f6',
      timer: 5000,
      timerProgressBar: true,
      showCloseButton: true,
      ...options
    });
  }

  static confirm(title: string, text?: string, options?: Partial<NotificationOptions>) {
    return Swal.fire({
      title,
      text,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6b7280',
      reverseButtons: true,
      ...options
    });
  }

  static delete(title: string = 'Delete Item', text?: string) {
    return Swal.fire({
      title,
      text: text || 'This action cannot be undone!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      reverseButtons: true,
    });
  }

  static loading(title: string = 'Loading...', text?: string) {
    return Swal.fire({
      title,
      text,
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });
  }

  static close() {
    Swal.close();
  }

  static toast(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'success') {
    const Toast = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      }
    });

    const iconColors = {
      success: '#10b981',
      error: '#ef4444',
      warning: '#f59e0b',
      info: '#3b82f6'
    };

    return Toast.fire({
      icon: type,
      title: message,
      iconColor: iconColors[type]
    });
  }
} 