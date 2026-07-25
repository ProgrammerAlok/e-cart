import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-profile',
  imports: [FormsModule],
  templateUrl: './profile.html',
})
export class Profile implements OnInit {
  auth = inject(AuthService);
  private toast = inject(ToastService);

  name = signal('');
  email = signal('');
  loading = signal(false);
  error = signal('');
  success = signal('');

  ngOnInit(): void {
    const user = this.auth.user();
    if (user) {
      this.name.set(user.name);
      this.email.set(user.email);
    }
  }

  onSubmit(): void {
    this.loading.set(true);
    this.error.set('');
    this.success.set('');

    if (!this.name() || !this.email()) {
      this.error.set('Name and email are required');
      this.loading.set(false);
      return;
    }

    this.auth.updateProfile({ name: this.name(), email: this.email() }).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set('Profile updated successfully');
        this.toast.show('Profile updated');
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Failed to update profile');
      },
    });
  }
}
